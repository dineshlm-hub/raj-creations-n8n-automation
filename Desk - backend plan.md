# Raj Creation Desk – backend plan

The desk page (`rajcreation.info/desk/`, source `website/src/desk.html` + `website/src/assets/desk.js`) is built and
tested against a simulated server. It needs one new n8n workflow and small additions to the bot before it works live.
Nothing here replaces an existing workflow; webhook paths and workflow IDs of the existing workflows stay the same.

## 1. New data tables (n8n → Data tables)

| Table | Columns |
|---|---|
| **RC Desk Staff** | name, role (`admin`/`staff`), pin_hash (SHA-256 of PIN + salt, never the PIN), last_login |
| **RC Desk Sessions** | token, name, role, exp (ms), fails, locked_until |
| **RC Desk Threads** | id (`wa:<phone>`, `ig:<id>`, `fb:<id>`), channel, handle, name, status (`open`/`done`), assignee, last_dir, last_by, last_text, last_ms, last_in_ms, unread |
| **RC Desk Messages** | thread_id, dir (`in`/`out`), by (`bot`, staff name, or empty), kind (`text`/`image`), text, media_url, ms, wa_id, client_id, failed |

Keep 90 days of messages (a daily clean-up deletes older rows).

## 2. New workflow "RC - Desk API" (webhook `POST /webhook/rc-desk`, allowed origin https://rajcreation.info)

Same pattern as "RC - Order Portal": the page posts `p=<json>`; every answer is JSON with `ok` and `now` (server time).

| action | in | out |
|---|---|---|
| login | pin | token, exp (12 h), name, role. 5 wrong PINs → locked 15 min |
| logout | token | ok |
| inbox | – | threads (last 300, newest first) |
| thread | id | thread, messages (last 200), customer (from RC Customers + RC Orders by phone) |
| read | id | ok (unread = 0) |
| reply | id, text, client_id | message, thread. Refuses when 24 h window closed (`error: "window"`), repeats of the same client_id are ignored. WhatsApp: Cloud API `/messages` with the existing WhatsApp credential. Instagram/Facebook: Graph API `/me/messages` with a Page token stored as an n8n credential. A WhatsApp reply also pauses the bot for that customer for 2 h (RC Customers `paused_until`) and assigns the chat to the sender if nobody has it |
| set | id + assignee (`me`/`""`) / status (`open`/`done`) / bot (`pause`/`resume`) | thread. Pause = `paused_until` +30 days (same as Mahek's WhatsApp "pause" command), resume = clear it |
| staff, staff_add, staff_remove | admin only | staff list / ok. The last admin can't be removed |

First admin: set in the workflow's Code node from an n8n variable (no PIN in the repository).

## 3. Bot additions ("Raj Creations - WhatsApp Lead Funnel v2")

* After "Read Message": upsert the thread and add an `in` message row (text, or `image` with the media id).
* After each WhatsApp send node: add an `out` row with `by: "bot"`.
* The bot already skips customers whose `paused_until` is in the future, so the desk's pause needs no other bot change.

## 4. Instagram + Facebook messages

1. In Meta Business Suite, connect the Instagram professional account to the Raj Creation Facebook Page.
2. In the Meta app (the one that runs WhatsApp): add the **Messenger** and **Instagram** products, subscribe the Page
   to `messages`, and request `pages_messaging`, `instagram_manage_messages` (App Review, a few days).
3. New small workflow "RC - Meta Inbox": webhook for Page/Instagram events (verify token from an n8n variable,
   signature checked with the app secret credential) → thread + `in` message rows.
