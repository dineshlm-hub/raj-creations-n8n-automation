# Raj Creation Desk – how it works

The desk is the page **rajcreation.info/desk/** (source `website/src/desk.html` + `website/src/assets/desk.js`).
Staff log in with their own PIN and see the WhatsApp chats, reply to customers, mark chats done, pause the bot for a
customer, and see all leads by business type. It runs on one n8n workflow plus two small additions to the bot.
No existing workflow was replaced; webhook paths and workflow IDs stayed the same.

## 1. Data tables (n8n → Data tables)

| Table | What it holds |
|---|---|
| **RC Desk Staff** | name, role (`admin`/`staff`), salt, pin_hash (SHA-256 of salt + PIN — never the PIN), last_login, active |
| **RC Desk Sessions** | 12-hour login tokens (stored only as a hash) and wrong-PIN counters |
| **RC Desk Threads** | per chat: status (`open`/`done`), assignee, read_ms, done_ms |
| **RC Desk Messages** | thread_id (`wa:<phone>`), channel, handle, name, dir (`in`/`out`), by (`bot`, a staff name, or empty), kind, text, ms, wa_id, client_id, failed |

Messages older than 90 days and expired sessions are deleted when someone logs in.

## 2. Workflow "RC - Desk API" (id `afZLXemjsIRMn0hb`, export `RC - Desk API.json`)

Webhook `POST /webhook/rc-desk`, allowed origin https://rajcreation.info. The page posts `p=<json>`; every answer is
JSON with `ok` and `now` (server time). The Code node "Handle" does all the logic; the nodes after it only save what
Handle decided (sessions, staff, thread state, bot pause) and send the WhatsApp reply.

| action | in | out |
|---|---|---|
| login | pin | token, exp (12 h), name, role. 5 wrong PINs from one address → locked 15 min; 25 in all → locked 15 min |
| logout | token | ok |
| inbox | – | chats from the last 30 days (max 300, newest first) |
| thread | id | thread, messages (last 200), customer (RC Customers + RC Orders by phone) |
| read | id | ok |
| reply | id, text, client_id | message, thread. Refused when 24 h have passed since the customer last wrote (WhatsApp's rule). The same client_id is never sent twice. Sent with the existing "WhatsApp account" credential. Also pauses the bot for that customer for 2 h (`paused_until` in RC Customers, never shortening a longer pause) and assigns the chat to the sender if nobody has it |
| set | id + assignee (`me`/`""`) / status (`open`/`done`) / bot (`pause`/`resume`) | thread. Pause = 30 days (like Mahek's WhatsApp "pause" command), resume = clear it |
| leads | – | everyone in RC Customers with type (reseller / retailer / wholesaler / other / unknown), stage, shop/city from their latest website order, order count and total |
| staff, staff_add, staff_pin, staff_remove | admin only | staff list / ok. 6-digit PINs, easy PINs refused, the last admin can't be removed |

The first admin (Mahek) was added straight into RC Desk Staff; the PIN itself is not stored anywhere in n8n or the repo.

## 3. Bot additions ("Raj Creations - WhatsApp Lead Funnel v2")

Two side branches that only write to RC Desk Messages, both set to continue on error so they can never stop the bot:

* **Desk: Customer Message Row → Desk: Save Customer Message** (after "Read Message"): every customer message, not Mahek's own.
  Photos, files and voice notes are saved as a label such as "📷 Photo: caption".
* **Desk: Bot Reply Row → Desk: Save Bot Reply** (after "Build Context"): one line saying what the bot did, e.g. "🤖 Sent the rate list link".

The bot already stays quiet for customers whose `paused_until` is in the future, so the desk's pause needed no other bot change.
Chats appear in the desk from the moment these branches went live (23 Dec 2026); older chats are not in it, but
everyone who ever messaged is in the Leads tab.

## 4. Instagram + Facebook messages (not connected yet)

1. In Meta Business Suite, connect the Instagram professional account to the Raj Creation Facebook Page.
2. In the Meta app (the one that runs WhatsApp): add the **Messenger** and **Instagram** products, subscribe the Page
   to `messages`, and request `pages_messaging`, `instagram_manage_messages` (App Review, a few days).
3. New small workflow "RC - Meta Inbox": webhook for Page/Instagram events (verify token from an n8n variable,
   signature checked with the app secret credential) → thread + `in` message rows.
