/* Raj Creation – the desk (rajcreation.info/desk/).
   Every customer conversation in one place: WhatsApp bot chats (website orders and questions arrive there too),
   Instagram and Facebook messages. Mahek and staff log in with their own PIN, read and reply, assign a chat,
   pause the bot for one customer, and mark chats done. Talks to the n8n workflow "RC - Desk API".

   Built to be hard to get wrong: a reply can't be sent twice or sent empty, WhatsApp's 24-hour rule is checked
   before typing, a failed send keeps the text, and nothing is lost when the internet drops. */
(() => {
  'use strict';

  const D = window.RC_DESK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $('#app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } },
  };
  const CH = { wa: ['WA', 'WhatsApp'], ig: ['IG', 'Instagram'], fb: ['FB', 'Facebook'], web: ['W', 'Website'] };
  const WINDOW_MS = 24 * 3600e3;   // WhatsApp, Instagram and Messenger: free replies only within 24 h of the customer's last message
  const MAX_LEN = { wa: 4096, ig: 1000, fb: 2000, web: 4096 };
  const nice = (p) => '+' + String(p || '').replace(/^91(\d{5})(\d{5})$/, '91 $1 $2');
  const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

  // ---------- time ----------
  let skew = 0; // server clock minus this device's clock, so "24 hours" is counted the same everywhere
  const now = () => Date.now() + skew;
  function ago(ms) {
    const s = Math.max(0, (now() - ms) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min';
    if (s < 86400) return Math.floor(s / 3600) + ' h';
    return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  const clock = (ms) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const dayName = (ms) => new Date(ms).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  function left(ms) { // time left in the reply window
    const m = Math.max(0, Math.round(ms / 60000));
    return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
  }

  // ---------- API ----------
  let session = store.get('rc_desk');
  if (session && !(session.token && session.exp > Date.now())) { store.del('rc_desk'); session = null; }
  async function api(action, data = {}) {
    const body = new URLSearchParams({ p: JSON.stringify(Object.assign({ action, token: session ? session.token : '' }, data)) });
    let res;
    try {
      const r = await fetch(D.api, { method: 'POST', body, cache: 'no-store' }); // plain form post: no CORS preflight
      res = await r.json();
    } catch {
      return { ok: false, error: 'network', message: 'Could not reach the server. Check the internet and try again.' };
    }
    if (res && typeof res.now === 'number') skew = res.now - Date.now();
    if (res && res.error === 'login' && action !== 'login' && action !== 'logout') {
      store.del('rc_desk'); session = null; showLogin('Your login has ended – please log in again.');
    }
    return res || { ok: false, error: 'server', message: 'No answer from the server.' };
  }

  // ---------- login ----------
  function showLogin(msg = '') {
    stopPolling();
    $('#tabs').hidden = true; $('#logout').hidden = true; $('#who').textContent = '';
    document.title = 'Desk – Raj Creation';
    app.className = 'wrap';
    app.innerHTML = `<div class="card" style="max-width:420px;margin:30px auto">
      <h1>Desk login</h1>
      <p class="muted small">Type your own desk PIN. Ask Mahek if you don't have one.</p>
      ${msg ? `<p class="msg warn">${esc(msg)}</p>` : ''}
      <form id="login-form" autocomplete="off">
        <label class="field"><span>PIN</span><input id="pin" class="code-input" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" required></label>
        <p class="msg err" id="login-err" hidden></p>
        <button class="btn primary block" type="submit" id="login-btn">Log in</button>
      </form></div>`;
    const pin = $('#pin');
    pin.addEventListener('input', () => { pin.value = pin.value.replace(/\D/g, '').slice(0, 6); $('#login-err').hidden = true; });
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('#login-err'), btn = $('#login-btn');
      if (pin.value.length < 4) { err.textContent = 'The PIN has 4 to 6 digits.'; err.hidden = false; pin.focus(); return; }
      btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Checking…';
      const r = await api('login', { pin: pin.value });
      btn.disabled = false; btn.textContent = 'Log in';
      if (!r.ok) { err.textContent = r.message || 'Wrong PIN.'; err.hidden = false; pin.value = ''; pin.focus(); return; }
      session = { token: r.token, exp: r.exp, name: r.name, role: r.role };
      store.set('rc_desk', session);
      start();
    });
    pin.focus();
  }

  $('#logout').addEventListener('click', async () => {
    if (drafts[openId] && !confirm('You have an unsent reply. Log out anyway?')) return;
    await api('logout');
    store.del('rc_desk'); session = null;
    showLogin('You are logged out.');
  });

  // ---------- state ----------
  let threads = [], openId = null, thread = null, messages = [], customer = null, tab = 'chats';
  let filter = store.get('rc_desk_filter') || 'reply', channel = 'all', query = '';
  const drafts = {};          // unsent reply text per chat, kept while switching chats
  let sending = false;
  const isMine = (t) => t.assignee && session && t.assignee === session.name;
  const needsReply = (t) => t.status !== 'done' && (t.last_human_dir || t.last_dir) === 'in'; // the bot answering doesn't count as a reply
  const windowLeft = (t) => (t.last_in_ms ? t.last_in_ms + WINDOW_MS - now() : -1);

  function visible() {
    const q = query.trim().toLowerCase();
    return threads.filter((t) => {
      if (channel !== 'all' && t.channel !== channel) return false;
      if (filter === 'reply' && !needsReply(t)) return false;
      if (filter === 'mine' && !(isMine(t) && t.status !== 'done')) return false;
      if (filter === 'open' && t.status === 'done') return false;
      if (filter === 'done' && t.status !== 'done') return false;
      if (q && ![t.name, t.handle, t.last_text, t.city].some((v) => String(v || '').toLowerCase().includes(q))) return false;
      return true;
    }).sort((a, b) => b.last_ms - a.last_ms);
  }

  // ---------- main layout ----------
  function start() {
    $('#tabs').hidden = false; $('#logout').hidden = false;
    $('#who').textContent = session.name + (session.role === 'admin' ? ' (admin)' : '');
    $('#tab-staff').hidden = session.role !== 'admin';
    showTab('chats');
    loadInbox();
    startPolling();
  }

  $('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (b) showTab(b.dataset.tab);
  });

  function showTab(name) {
    tab = name;
    for (const b of $$('#tabs button[data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === name));
    app.className = 'wrap wide';
    if (name === 'staff') { renderStaff(); return; }
    if (name === 'leads') { renderLeads(); return; }
    app.innerHTML = `<div class="desk" id="desk"><section class="pane-list" aria-label="Chats"><div id="list-head"></div><div id="list"></div></section>
      <section class="pane-thread" id="thread" aria-label="Conversation"></section></div>`;
    renderListHead(); renderList(); renderThread();
  }

  function renderListHead() {
    const f = [['reply', 'Needs reply'], ['mine', 'Mine'], ['open', 'All open'], ['done', 'Done']];
    const c = [['all', 'All'], ['wa', 'WhatsApp'], ['ig', 'Instagram'], ['fb', 'Facebook']];
    $('#list-head').innerHTML = `<input class="search" type="search" id="q" placeholder="Search name, number, city, message" value="${esc(query)}" aria-label="Search chats">
      <div class="chips" role="group" aria-label="Show">${f.map(([k, n]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="${filter === k}">${n} <span data-n="${k}"></span></button>`).join('')}</div>
      <div class="chips" role="group" aria-label="Channel">${c.map(([k, n]) => `<button class="chip" type="button" data-channel="${k}" aria-pressed="${channel === k}">${n}</button>`).join('')}</div>`;
    $('#q').addEventListener('input', (e) => { query = e.target.value; renderList(); });
  }

  function renderCounts() {
    const n = { reply: threads.filter(needsReply).length, mine: threads.filter((t) => isMine(t) && t.status !== 'done').length };
    for (const el of $$('[data-n]')) el.textContent = n[el.dataset.n] ? `(${n[el.dataset.n]})` : '';
    const badge = $('#n-open');
    badge.hidden = !n.reply; badge.textContent = n.reply;
    document.title = (n.reply ? `(${n.reply}) ` : '') + 'Desk – Raj Creation';
  }

  function preview(t) {
    const who = t.last_dir === 'in' ? '' : t.last_by === 'bot' ? 'Bot: ' : 'You: ';
    return who + (t.last_text || '');
  }

  function renderList() {
    renderCounts();
    const box = $('#list');
    if (!box) return;
    const list = visible();
    if (!list.length) {
      box.innerHTML = `<p class="empty-pane">${threads.length ? (filter === 'reply' ? '🎉 No chats waiting for a reply.' : 'No chats here.') : 'No chats yet.'}</p>`;
      return;
    }
    box.innerHTML = list.map((t) => {
      const [ab] = CH[t.channel] || ['?'];
      const pills = [];
      if (t.status === 'done') pills.push('<span class="pill done">Done</span>');
      if (t.assignee) pills.push(`<span class="pill${isMine(t) ? ' mine' : ''}">${esc(isMine(t) ? 'Mine' : t.assignee)}</span>`);
      if (t.bot === 'paused') pills.push('<span class="pill">Bot paused</span>');
      for (const f of t.flags || []) pills.push(`<span class="pill flag">${esc(f)}</span>`);
      return `<button type="button" class="th${t.unread ? ' unread' : ''}" data-id="${esc(t.id)}" aria-current="${t.id === openId}">
        <span class="ch ${esc(t.channel)}" title="${esc((CH[t.channel] || [])[1] || '')}">${ab}</span>
        <span style="min-width:0"><span class="nm">${esc(t.name || t.handle)}</span><span class="pv">${esc(preview(t))}</span>${pills.join('')}</span>
        <span class="tm">${esc(ago(t.last_ms))}</span></button>`;
    }).join('');
  }

  app.addEventListener('click', (e) => {
    const th = e.target.closest('.th[data-id]');
    if (th) { openThread(th.dataset.id); return; }
    const f = e.target.closest('[data-filter]');
    if (f) { filter = f.dataset.filter; store.set('rc_desk_filter', filter); renderListHead(); renderList(); return; }
    const c = e.target.closest('[data-channel]');
    if (c) { channel = c.dataset.channel; renderListHead(); renderList(); return; }
    const q = e.target.closest('[data-quick]');
    if (q) { insertQuick(q.dataset.quick); return; }
    const act = e.target.closest('[data-act]');
    if (act) { threadAction(act.dataset.act, act); return; }
    if (e.target.closest('#back')) { closeThread(); return; }
  });

  // ---------- inbox ----------
  let loadingInbox = false;
  async function loadInbox() {
    if (loadingInbox || !session) return;
    loadingInbox = true;
    const r = await api('inbox');
    loadingInbox = false;
    if (!r.ok) { if (r.error === 'network') netWarn(true); return; }
    netWarn(false);
    threads = r.threads || [];
    if (tab === 'chats') renderList();
    if (openId) { const t = threads.find((x) => x.id === openId); if (t && thread && t.last_ms > thread.last_ms) loadThread(true); }
  }

  function netWarn(on) {
    let el = $('#net');
    if (on && !el) { app.insertAdjacentHTML('afterbegin', '<p class="msg warn" id="net">No connection to the server – showing what was loaded last. Retrying…</p>'); }
    if (!on && el) el.remove();
  }

  // ---------- one conversation ----------
  async function openThread(id) {
    if (openId && openId !== id) saveDraft();
    openId = id; thread = threads.find((t) => t.id === id) || null; messages = []; customer = null;
    $('#desk')?.classList.add('open');
    renderList(); renderThread(true);
    await loadThread();
    if (thread && thread.unread) { thread.unread = 0; api('read', { id }); renderList(); }
  }

  function closeThread() {
    saveDraft();
    openId = null; thread = null;
    $('#desk')?.classList.remove('open');
    renderList(); renderThread();
  }

  async function loadThread(quiet) {
    const id = openId;
    const r = await api('thread', { id });
    if (id !== openId) return; // another chat was opened meanwhile
    if (!r.ok) { if (!quiet) $('#thread').innerHTML = `<div class="card"><p class="msg err">${esc(r.message || 'Could not open this chat.')}</p></div>`; return; }
    const msgs = r.messages || [], same = quiet && msgs.length === messages.length && (msgs.at(-1) || {}).ms === (messages.at(-1) || {}).ms
      && JSON.stringify(r.thread) === JSON.stringify(thread);
    thread = r.thread; messages = msgs; customer = r.customer || null;
    if (same) return; // nothing new: leave the screen (and anything being typed) alone
    const i = threads.findIndex((t) => t.id === id);
    if (i >= 0) threads[i] = Object.assign(threads[i], thread);
    renderThread();
  }

  function saveDraft() { const ta = $('#reply-text'); if (ta && openId) { if (ta.value.trim()) drafts[openId] = ta.value; else delete drafts[openId]; } }

  function linkify(s) {
    return esc(s).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)'"]/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  }

  function messagesHtml() {
    let last = '';
    return messages.map((m) => {
      if (m.kind === 'history') { // from the bot's notes, before the desk saved each message: exact times aren't known
        const sep = last !== 'history' ? '<span class="day">Earlier messages (from the bot\'s notes – the bot\'s answers aren\'t saved)</span>' : ''; last = 'history';
        return `${sep}<div class="bub hist">${linkify(m.text || '')}<span class="meta">Customer · earlier</span></div>`;
      }
      const d = dayName(m.ms), out = m.dir === 'out', bot = out && m.by === 'bot';
      const sep = d !== last ? `<span class="day">${esc(d)}</span>` : ''; last = d;
      const by = out ? (bot ? 'Bot' : m.by || 'Staff') : '';
      const body = m.kind === 'image' && m.media_url ? `<img src="${esc(m.media_url)}" alt="Photo from customer" loading="lazy">${m.text ? linkify(m.text) : ''}`
        : m.kind === 'image' ? `📷 Photo${m.text ? ': ' + linkify(m.text) : ''}` : linkify(m.text || '');
      return `${sep}<div class="bub${out ? ' out' : ''}${bot ? ' bot' : ''}">${body}<span class="meta">${esc(by ? by + ' · ' : '')}${esc(clock(m.ms))}${m.failed ? ' · ⚠️ not delivered' : ''}</span></div>`;
    }).join('');
  }

  const QUICK = [
    ['Rate list', () => `Here is our rate list: ${D.rates}`],
    ['Catalogue', () => `Our catalogue: ${D.site}/`],
    ['Checking stock', () => 'Thank you! We are checking stock and will confirm your order shortly.'],
    ['Shipping', () => 'Shipping is charged separately and depends on your location. We will share the amount with your order confirmation.'],
    ['Shop & city?', () => 'Please share your shop name and city, so we can prepare your order.'],
    ['Minimums', () => 'Minimum order is ₹5,000 before GST, in full packets / boxes. Under ₹12,000, please take at least 8 packets / boxes of each item.'],
  ];
  function insertQuick(i) {
    const ta = $('#reply-text'); if (!ta || ta.disabled) return;
    const text = QUICK[Number(i)][1]();
    ta.value = ta.value.trim() ? ta.value.replace(/\s*$/, '\n') + text : text;
    ta.focus(); updateReplyState();
  }

  function renderThread(loading) {
    const box = $('#thread');
    if (!box) return;
    if (!openId || !thread) { box.innerHTML = '<div class="card empty-pane">Choose a chat on the left.</div>'; return; }
    const t = thread, [, chName] = CH[t.channel] || ['', ''];
    const wl = windowLeft(t), open = wl > 0, paused = t.bot === 'paused';
    const contact = t.channel === 'wa' ? `<a href="tel:+${esc(t.handle)}">${esc(nice(t.handle))}</a>` : esc(t.handle || '');
    const cust = customer ? `<dl class="kv" style="margin-top:8px">${[['Shop', customer.shop], ['City', [customer.city, customer.state].filter(Boolean).join(', ')], ['Type', customer.type], ['Language', customer.lang]]
      .filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`
      + ((customer.orders || []).length ? `<p class="small" style="margin:8px 0 0"><b>Website orders:</b> ${customer.orders.slice(0, 5).map((o) => `<a href="${D.base}orders/#${encodeURIComponent(o.order_id)}" target="_blank" rel="noopener">${esc(o.order_id)}</a> ${esc(inr(o.total))} (${esc(o.status)})`).join(' · ')}</p>` : '') : '';
    const winNote = t.channel === 'web' ? '' : open
      ? `<p class="small muted">You can reply for <b>${esc(left(wl))}</b> more (${esc(chName)} allows free replies for 24 hours after the customer's last message).</p>`
      : `<p class="msg warn small">The customer last wrote ${t.last_in_ms ? esc(ago(t.last_in_ms)) + ' ago' : 'more than a day ago'}. ${esc(chName)} only allows a reply within 24 hours of their last message.${t.channel === 'wa' ? ` Call them on <a href="tel:+${esc(t.handle)}">${esc(nice(t.handle))}</a>, or ask them to message you.` : ' Ask them to message you again.'}</p>`;
    const draft = drafts[openId] || '';
    box.innerHTML = `<div class="card">
      <div class="thread-head">
        <button class="btn small" type="button" id="back" aria-label="Back to chats">←</button>
        <span class="ch ${esc(t.channel)}">${(CH[t.channel] || ['?'])[0]}</span>
        <div class="who"><b>${esc(t.name || t.handle)}</b><br><span class="small muted">${esc(chName)} · ${contact}</span></div>
      </div>
      <div class="acts">
        ${isMine(t) ? '<button class="btn small" type="button" data-act="unassign">Unassign me</button>' : `<button class="btn small" type="button" data-act="assign">${t.assignee ? `Take over from ${esc(t.assignee)}` : 'Assign to me'}</button>`}
        ${t.status === 'done' ? '<button class="btn small" type="button" data-act="reopen">Reopen</button>' : '<button class="btn small" type="button" data-act="done">✓ Mark done</button>'}
        ${t.channel === 'wa' ? (paused ? '<button class="btn small" type="button" data-act="resume">▶ Turn bot back on</button>' : '<button class="btn small" type="button" data-act="pause">⏸ Pause bot</button>') : ''}
      </div>
      ${t.channel === 'wa' && paused ? `<p class="small muted">The bot is not answering this customer${t.paused_until ? ' until ' + esc(new Date(t.paused_until).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })) : ''}. Turn it back on when you are done.</p>` : ''}
      ${cust}
    </div>
    <div class="msgs" id="msgs" aria-live="polite">${loading && !messages.length ? '<span class="day"><span class="spin"></span> Loading…</span>' : messagesHtml() || '<span class="day">No messages yet</span>'}</div>
    <div class="card reply">
      ${winNote}
      <div class="quick" aria-label="Quick replies">${QUICK.map(([n], i) => `<button type="button" data-quick="${i}"${open || t.channel === 'web' ? '' : ' disabled'}>${esc(n)}</button>`).join('')}</div>
      <label class="field" style="margin:6px 0"><span class="sr-only">Reply</span>
        <textarea id="reply-text" maxlength="${MAX_LEN[t.channel] || 1000}" placeholder="${open || t.channel === 'web' ? 'Type your reply…' : 'Reply window closed'}"${open || t.channel === 'web' ? '' : ' disabled'}>${esc(draft)}</textarea></label>
      <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap">
        <span class="small muted" id="reply-info"></span>
        <button class="btn wa" type="button" id="send" disabled>Send</button>
      </div>
      <p class="msg err" id="send-err" hidden></p>
    </div>`;
    const m = $('#msgs'); m.scrollTop = m.scrollHeight;
    const ta = $('#reply-text');
    ta.addEventListener('input', updateReplyState);
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendReply(); } });
    $('#send').addEventListener('click', sendReply);
    updateReplyState();
  }

  function updateReplyState() {
    const ta = $('#reply-text'), btn = $('#send'), info = $('#reply-info');
    if (!ta || !btn) return;
    const n = ta.value.trim().length, max = Number(ta.maxLength) || 1000;
    btn.disabled = sending || ta.disabled || !n;
    info.textContent = n ? `${ta.value.length} / ${max} · Ctrl+Enter sends` : '';
  }

  async function sendReply() {
    const ta = $('#reply-text');
    if (!ta || sending || ta.disabled) return;
    const text = ta.value.trim();
    if (!text) return;
    if (thread.channel !== 'web' && windowLeft(thread) <= 0) { renderThread(); return; }
    if (thread.assignee && !isMine(thread) && !confirm(`${thread.assignee} is handling this chat. Send your reply anyway?`)) return;
    sending = true; updateReplyState();
    const btn = $('#send'); btn.innerHTML = '<span class="spin"></span> Sending…';
    const id = openId;
    const r = await api('reply', { id, text, client_id: id + ':' + Date.now() }); // client_id: the server ignores a repeat of the same send
    sending = false;
    if (id !== openId) return;
    if (!r.ok) {
      const err = $('#send-err');
      err.textContent = (r.message || 'Not sent.') + ' Your text is still in the box.';
      err.hidden = false; btn.textContent = 'Send'; updateReplyState();
      if (r.error === 'window') { thread.last_in_ms = r.last_in_ms || thread.last_in_ms; }
      return;
    }
    ta.value = ''; delete drafts[id]; // cleared first, so the re-render doesn't keep it as a draft
    messages.push(r.message || { dir: 'out', by: session.name, text, ms: now() });
    if (r.thread) Object.assign(thread, r.thread);
    const i = threads.findIndex((t) => t.id === id); if (i >= 0) Object.assign(threads[i], thread, { last_dir: 'out', last_by: session.name, last_text: text, last_ms: now() });
    renderThread(); renderList();
  }

  async function threadAction(act, btn) {
    const id = openId;
    if (act === 'done' && thread.last_dir === 'in' && !confirm('The customer\'s last message has no reply yet. Mark this chat done anyway?')) return;
    const data = { id };
    if (act === 'assign') data.assignee = 'me';
    if (act === 'unassign') data.assignee = '';
    if (act === 'done') data.status = 'done';
    if (act === 'reopen') data.status = 'open';
    if (act === 'pause') data.bot = 'pause';
    if (act === 'resume') data.bot = 'resume';
    btn.disabled = true;
    const r = await api('set', data);
    btn.disabled = false;
    if (!r.ok) { alert(r.message || 'That did not work – please try again.'); return; }
    if (id !== openId) return;
    saveDraft();
    Object.assign(thread, r.thread || {});
    const i = threads.findIndex((t) => t.id === id); if (i >= 0) Object.assign(threads[i], thread);
    renderThread(); renderList();
  }

  // ---------- staff (admin only) ----------
  async function renderStaff() {
    app.innerHTML = '<div class="card"><h2>Staff</h2><p><span class="spin"></span> Loading…</p></div>';
    const r = await api('staff');
    if (tab !== 'staff') return;
    if (!r.ok) { app.innerHTML = `<div class="card"><p class="msg err">${esc(r.message || 'Could not load staff.')}</p></div>`; return; }
    const list = r.staff || [];
    app.innerHTML = `<div class="card" style="max-width:640px"><h2>Staff</h2>
      <p class="muted small">Everyone who can use the desk. Each person has their own PIN, so the desk shows who replied and who is handling each chat.</p>
      <div>${list.map((s) => `<div class="staff-row"><span><b>${esc(s.name)}</b>${s.role === 'admin' ? ' <span class="pill">admin</span>' : ''}<br><span class="small muted">${s.last_login ? 'Last login ' + esc(ago(s.last_login)) : 'Not logged in yet'}</span></span>
        <span class="acts" style="margin:0"><button class="btn small" type="button" data-newpin="${esc(s.name)}">New PIN</button>${s.name === session.name ? '<span class="small muted" style="align-self:center">you</span>' : `<button class="btn small" type="button" data-remove="${esc(s.name)}">Remove</button>`}</span></div>`).join('')}</div>
    </div>
    <div class="card" style="max-width:640px"><h2>Add a person</h2>
      <form id="staff-form" autocomplete="off">
        <label class="field"><span>Name (shown on their replies)</span><input type="text" id="s-name" maxlength="30" required></label>
        <label class="field"><span>PIN (6 digits – give it to them privately)</span><input type="text" id="s-pin" inputmode="numeric" maxlength="6" required></label>
        <label class="check"><input type="checkbox" id="s-admin"> <span>Admin (can add and remove staff)</span></label>
        <p class="msg err" id="s-err" hidden></p>
        <button class="btn primary" type="submit">Add</button>
      </form></div>`;
    $('#s-pin').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
    $('#staff-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('#s-name').value.trim().replace(/\s+/g, ' '), pin = $('#s-pin').value, err = $('#s-err');
      const bad = name.length < 2 ? 'Please type a name.' : list.some((s) => s.name.toLowerCase() === name.toLowerCase()) ? 'Someone already has this name.'
        : !/^\d{6}$/.test(pin) ? 'The PIN must be 6 digits.' : /^(\d)\1{5}$|^(012345|123456|234567|345678|456789|987654|654321)$/.test(pin) ? 'This PIN is too easy to guess – choose another.' : '';
      if (bad) { err.textContent = bad; err.hidden = false; return; }
      const r2 = await api('staff_add', { name, pin, role: $('#s-admin').checked ? 'admin' : 'staff' });
      if (!r2.ok) { err.textContent = r2.message || 'Could not add.'; err.hidden = false; return; }
      renderStaff();
    });
    for (const b of $$('[data-newpin]')) b.addEventListener('click', async () => {
      const who = b.dataset.newpin;
      const pin = (prompt(`New 6-digit PIN for ${who}:`) || '').trim();
      if (!pin) return;
      const r2 = await api('staff_pin', { name: who, pin });
      alert(r2.ok ? `${who}'s PIN is changed. The old PIN no longer works.` : (r2.message || 'Could not change the PIN.'));
    });
    for (const b of $$('[data-remove]')) b.addEventListener('click', async () => {
      if (!confirm(`Remove ${b.dataset.remove} from the desk? Their PIN stops working at once.`)) return;
      const r2 = await api('staff_remove', { name: b.dataset.remove });
      if (!r2.ok) { alert(r2.message || 'Could not remove.'); return; }
      renderStaff();
    });
  }

  // ---------- leads (everyone who has messaged the bot, by business type) ----------
  const TYPES = [['all', 'All'], ['reseller', 'Reseller / New business'], ['retailer', 'Retailer'], ['wholesaler', 'Wholesaler'], ['other', 'Other'], ['unknown', 'Not told yet']];
  const TYPE_NAME = Object.fromEntries(TYPES);
  const STAGE = { awaiting_language: 'Choosing language', awaiting_category: 'Choosing business type', awaiting_details: 'Asked for shop details', rate_list_sent: 'Got the rate list',
    order_received: 'Sent an order', catalogue_sent: 'Got the catalogue', '': 'New' };
  const stageName = (s) => STAGE[s] || String(s || '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  let leads = null, leadType = 'all', leadQuery = '', leadOrders = false;
  function leadsShown() {
    const q = leadQuery.trim().toLowerCase();
    return (leads || []).filter((l) => (leadType === 'all' || l.type === leadType) && (!leadOrders || l.orders)
      && (!q || [l.name, l.phone, l.shop, l.city, l.details, l.last_message, l.interested].some((v) => String(v || '').toLowerCase().includes(q))));
  }
  async function renderLeads(refresh) {
    if (!leads || refresh) {
      app.innerHTML = '<div class="card"><h2>Leads</h2><p><span class="spin"></span> Loading…</p></div>';
      const r = await api('leads');
      if (tab !== 'leads') return;
      if (!r.ok) { app.innerHTML = `<div class="card"><p class="msg err">${esc(r.message || 'Could not load the leads.')}</p></div>`; return; }
      leads = r.leads || [];
    }
    const n = Object.fromEntries(TYPES.map(([k]) => [k, k === 'all' ? leads.length : leads.filter((l) => l.type === k).length]));
    app.innerHTML = `<div class="leads-top">
        <input class="search" type="search" id="lq" placeholder="Search name, number, shop, city, message" value="${esc(leadQuery)}" aria-label="Search leads">
        <button class="btn small" type="button" id="lcsv">⬇ Download sheet</button>
        <button class="btn small" type="button" id="lref">↻ Refresh</button></div>
      <div class="chips" role="group" aria-label="Business type">${TYPES.map(([k, nm]) => `<button class="chip" type="button" data-ltype="${k}" aria-pressed="${leadType === k}">${esc(nm)} (${n[k]})</button>`).join('')}
        <button class="chip" type="button" id="lord" aria-pressed="${leadOrders}">Has website orders</button></div>
      <div id="lbody"></div>`;
    $('#lq').addEventListener('input', (e) => { leadQuery = e.target.value; leadsTable(); });
    $('#lcsv').addEventListener('click', downloadLeads);
    $('#lref').addEventListener('click', () => renderLeads(true));
    $('#lord').addEventListener('click', () => { leadOrders = !leadOrders; renderLeads(); });
    for (const b of $$('[data-ltype]')) b.addEventListener('click', () => { leadType = b.dataset.ltype; renderLeads(); });
    leadsTable();
  }
  function leadsTable() {
    const list = leadsShown(), box = $('#lbody');
    if (!list.length) { box.innerHTML = `<p class="empty-pane">${leads.length ? 'No leads match.' : 'No leads yet.'}</p>`; return; }
    const shown = list.slice(0, 500);
    box.innerHTML = `<p class="small muted">${list.length} ${list.length === 1 ? 'lead' : 'leads'}${list.length > shown.length ? ` – showing the newest ${shown.length}; use search or Download sheet for all` : ''}</p>
      <table class="ltable"><thead><tr><th>Name</th><th>Type</th><th>Shop / city</th><th>Stage</th><th>Orders</th><th>Last message</th><th>Last active</th><th></th></tr></thead><tbody>
      ${shown.map((l) => `<tr>
        <td><b>${esc(l.name || nice(l.phone))}</b><div class="sub"><a href="tel:+${esc(l.phone)}">${esc(nice(l.phone))}</a></div></td>
        <td><span class="tpill ${esc(l.type)}">${esc(TYPE_NAME[l.type] || l.type)}</span>${l.paused ? '<div class="sub">Bot paused</div>' : ''}</td>
        <td>${esc([l.shop, l.city].filter(Boolean).join(', ') || l.details || '–')}${l.state ? `<div class="sub">${esc(l.state)}</div>` : ''}</td>
        <td>${esc(stageName(l.stage))}</td>
        <td>${l.orders ? `${l.orders} · ${esc(inr(l.orders_total))}<div class="sub"><a href="${D.base}orders/#${encodeURIComponent(l.last_order)}" target="_blank" rel="noopener">${esc(l.last_order)}</a> ${esc(l.last_order_status)}</div>` : '–'}</td>
        <td><div class="msgcell">${esc(l.last_message || '')}</div></td>
        <td class="sub">${l.last_ms ? esc(ago(l.last_ms)) : '–'}</td>
        <td><button class="btn small" type="button" data-lchat="${esc(l.phone)}">Chat</button></td></tr>`).join('')}
      </tbody></table>`;
    for (const b of $$('[data-lchat]')) b.addEventListener('click', () => {
      // opens the chat here, with the earlier messages the bot noted, even if the customer hasn't written lately
      filter = 'open'; showTab('chats'); openThread('wa:' + b.dataset.lchat);
    });
  }
  function downloadLeads() {
    const cols = [['Name', 'name'], ['Phone', 'phone'], ['Type', (l) => TYPE_NAME[l.type] || l.type], ['Shop', 'shop'], ['City', 'city'], ['State', 'state'], ['Details', 'details'],
      ['Stage', (l) => stageName(l.stage)], ['Interested in', 'interested'], ['Order value', 'order_value'], ['Website orders', 'orders'], ['Orders total', 'orders_total'],
      ['Last order', 'last_order'], ['Last message', 'last_message'], ['Last active', (l) => (l.last_ms ? new Date(l.last_ms).toLocaleString('en-IN') : '')],
      ['First contact', (l) => (l.first_ms ? new Date(l.first_ms).toLocaleString('en-IN') : '')]];
    // spreadsheet-safe cells: quotes escaped, and text starting with = + - @ is not run as a formula
    const cell = (v) => { let t = String(v ?? '').replace(/\s+/g, ' ').trim(); if (/^[=+\-@]/.test(t)) t = "'" + t; return /[",]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const rows = [cols.map((c) => c[0]).join(',')].concat(leadsShown().map((l) => cols.map(([, k]) => cell(typeof k === 'function' ? k(l) : l[k])).join(',')));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    link.download = `raj-creation-leads-${leadType}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  }

  // ---------- refresh ----------
  let pollTimer = null;
  function startPolling() {
    stopPolling();
    const tick = () => {
      if (!session) return;
      loadInbox();
      if (openId && tab === 'chats') loadThread(true).then(() => {}); // new messages in the open chat
      pollTimer = setTimeout(tick, document.hidden ? 60000 : 15000);
    };
    pollTimer = setTimeout(tick, 15000);
  }
  function stopPolling() { clearTimeout(pollTimer); pollTimer = null; }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && session) { loadInbox(); startPolling(); } });
  addEventListener('online', () => { if (session) loadInbox(); });
  addEventListener('beforeunload', (e) => { saveDraft(); if (Object.keys(drafts).length) { e.preventDefault(); e.returnValue = ''; } });

  // keep the re-render from wiping text being typed: the open chat re-renders only when something changed
  const _render = renderThread;
  renderThread = function (loading) { // eslint-disable-line no-func-assign
    const ta = $('#reply-text');
    if (ta && openId && document.activeElement === ta) {
      saveDraft();
      const pos = [ta.selectionStart, ta.selectionEnd];
      _render(loading);
      const t2 = $('#reply-text'); if (t2 && !t2.disabled) { t2.focus(); t2.setSelectionRange(pos[0], pos[1]); }
      return;
    }
    if (ta && openId) saveDraft();
    _render(loading);
  };

  if (session) start(); else showLogin();
})();
