/* Fintech Telex app v2 (Android and iOS) */
(function () {
  'use strict';
  var SITE = 'https://fintechtelex.com';
  var API = SITE + '/wp-json/wp/v2';
  var PER_PAGE = 15;
  var CAP = window.Capacitor;
  var native = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
  var ios = native && CAP.getPlatform() === 'ios';
  function plugin(name) { return native && CAP.registerPlugin ? CAP.registerPlugin(name) : null; }
  var Share = plugin('Share'), Browser = plugin('Browser'), Prefs = plugin('Preferences'),
      LN = plugin('LocalNotifications'), AppP = plugin('App'), AdMob = ios ? null : plugin('AdMob'); // the iOS app has no ads
  var BANNER_ID = 'ca-app-pub-3767130322540498/1234948476';

  var SECTIONS = [
    { id: 0, name: 'Latest' },
    { id: 644, name: 'FinTech' },
    { id: 15, name: 'Finance' },
    { id: 14, name: 'Crypto News' },
    { id: 220, name: 'Business' },
    { id: 163, name: 'Nigeria News' },
    { id: 147, name: 'Politics' },
    { id: 8, name: 'Diaspora Voice' },
    { id: 2, name: 'Artificial Intelligence' },
    { id: 35, name: 'Tech News' },
    { id: 17, name: 'Security News' },
    { id: 12, name: 'World' },
    { id: 7, name: 'Sports' },
    { id: 6, name: 'Entertainment' },
    { id: 405, name: 'Fintech Spotlight' }
  ];
  var CAT_NAMES = {};
  SECTIONS.forEach(function (s) { if (s.id) CAT_NAMES[s.id] = s.name; });
  Object.assign(CAT_NAMES, { 198: 'Economy', 643: 'Cryptocurrency', 642: 'Technology', 16: 'Tech' });

  var DATA_TOOLS = [
    { url: SITE + '/data/remittance-cost-calculator/', t: 'Remittance Cost Calculator', d: 'Compare what it costs to send money to African countries, by provider and amount (World Bank survey data).' },
    { url: SITE + '/data/nigeria-licensed-fintech-directory/', t: 'Nigeria Licensed Fintech Directory', d: 'CBN-licensed IMTOs and payment companies in one searchable list.' },
    { url: SITE + '/data/', t: 'Africa Data Center', d: 'All Fintech Telex data pages on fintech, remittances and digital finance.' }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var view = $('#view');
  var state = { tab: 'home', cat: 0, page: 1, posts: [], search: '', stack: [] };

  /* ---------- storage ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full */ } }
  function prefSet(k, v) { lsSet(k, v); if (Prefs) Prefs.set({ key: k, value: String(v) }).catch(function () {}); }

  var settings = Object.assign({ theme: 'system', fontSize: 17, notify: true }, lsGet('settings', {}));
  function saveSettings() { lsSet('settings', settings); prefSet('notify', settings.notify ? 'on' : 'off'); }

  /* ---------- theme ---------- */
  function applyTheme() {
    var dark = settings.theme === 'dark' || (settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.setProperty('--fs', settings.fontSize + 'px');
    var SB = plugin('StatusBar');
    if (SB) { SB.setStyle({ style: dark ? 'DARK' : 'LIGHT' }).catch(function () {}); if (!ios) SB.setBackgroundColor({ color: dark ? '#0f1519' : '#ffffff' }).catch(function () {}); }
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function decode(html) { var t = document.createElement('textarea'); t.innerHTML = html || ''; return t.value; }
  function fmtDate(d) { try { return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return ''; } }
  function img(p, size) {
    var m = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0];
    if (!m || !m.source_url) return '';
    var s = m.media_details && m.media_details.sizes;
    if (size && s && s[size]) return s[size].source_url;
    if (size && s && s.medium_large) return s.medium_large.source_url;
    return m.source_url;
  }
  var AUTHORS = { 157: 'Adeluola Abiola', 80: 'Pamela Aghedo', 4: 'Damilare Famuyiwa' };
  function author(p) { var a = p._embedded && p._embedded.author && p._embedded.author[0]; if (a && a.name) return a.name; return AUTHORS[p.author] || 'Fintech Telex'; }
  function catName(p) { var ids = p.categories || []; for (var i = 0; i < ids.length; i++) if (CAT_NAMES[ids[i]]) return CAT_NAMES[ids[i]]; return ''; }
  function slim(p) {
    return { id: p.id, author: p.author, date: p.date, link: p.link, title: p.title, excerpt: p.excerpt, categories: p.categories,
      _embedded: { 'wp:featuredmedia': p._embedded && p._embedded['wp:featuredmedia'] ? [{ source_url: img(p, 'large'), media_details: { sizes: { medium: { source_url: img(p, 'medium') } } } }] : [], author: [{ name: author(p) }] } };
  }

  function setOffline(on) { $('#offline').classList.toggle('hidden', !on); }
  window.addEventListener('online', function () { setOffline(false); if (state.tab === 'home' && !state.stack.length && !state.loaded) loadList(true); });
  window.addEventListener('offline', function () { setOffline(true); });

  async function api(path) {
    var r = await fetch(API + path, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    var total = parseInt(r.headers.get('X-WP-TotalPages') || r.headers.get('x-wp-totalpages') || '1', 10);
    var body = await r.json();
    return { body: body, totalPages: total };
  }
  var FIELDS = '_fields=id,date,link,title,excerpt,categories,author,_links,_embedded&_embed=wp:featuredmedia';

  /* ---------- rendering ---------- */
  function spinner() { view.innerHTML = '<div class="spinner" role="status" aria-label="Loading"></div>'; }
  function cardHTML(p, hero) {
    var src = img(p, hero ? 'large' : 'medium'), c = catName(p), title = esc(decode(p.title && p.title.rendered));
    if (hero) {
      return '<a class="hero card-link" data-id="' + p.id + '">' + (src ? '<img loading="lazy" alt="" src="' + esc(src) + '">' : '') +
        '<div class="body">' + (c ? '<div class="cat">' + esc(c) + '</div>' : '') + '<h2>' + title + '</h2><div class="meta">' + esc(author(p)) + ' &middot; ' + fmtDate(p.date) + '</div></div></a>';
    }
    return '<div class="item card-link" data-id="' + p.id + '">' + (src ? '<img loading="lazy" alt="" src="' + esc(src) + '">' : '') +
      '<div>' + (c ? '<div class="cat">' + esc(c) + '</div>' : '') + '<h3>' + title + '</h3><div class="meta">' + fmtDate(p.date) + '</div></div></div>';
  }
  var postCache = {};
  function bindCards(list) {
    list.forEach(function (p) { postCache[p.id] = p; });
    view.querySelectorAll('.card-link').forEach(function (el) {
      el.onclick = function () { openPost(parseInt(el.getAttribute('data-id'), 10)); };
    });
  }

  function renderChips() {
    var chips = $('#chips');
    chips.innerHTML = SECTIONS.map(function (s) { return '<button class="chip' + (s.id === state.cat ? ' active' : '') + '" data-cat="' + s.id + '">' + esc(s.name) + '</button>'; }).join('');
    chips.querySelectorAll('.chip').forEach(function (b) {
      b.onclick = function () { state.cat = parseInt(b.getAttribute('data-cat'), 10); state.search = ''; loadList(true); renderChips(); };
    });
    var a = chips.querySelector('.chip.active'); if (a && a.scrollIntoView) a.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  var loadSeq = 0;
  async function loadList(reset) {
    var seq = ++loadSeq;
    if (reset) { state.page = 1; state.posts = []; spinner(); window.scrollTo(0, 0); }
    var key = 'list:' + state.cat + ':' + state.search;
    var q = '/posts?per_page=' + PER_PAGE + '&page=' + state.page + '&' + FIELDS;
    if (state.cat) q += '&categories=' + state.cat;
    if (state.search) q += '&search=' + encodeURIComponent(state.search);
    try {
      var res;
      try { res = await api(q); } catch (e1) { await new Promise(function (ok) { setTimeout(ok, 1500); }); res = await api(q); }
      if (seq !== loadSeq || state.tab !== 'home' || state.stack.length) return; // the reader moved on
      state.loaded = true;
      state.totalPages = res.totalPages;
      state.posts = state.posts.concat(res.body);
      if (state.page === 1) lsSet(key, res.body.map(slim));
      setOffline(false);
    } catch (e) {
      if (seq !== loadSeq || state.tab !== 'home' || state.stack.length) return; // the reader moved on
      if (state.page === 1) { state.loaded = false; state.posts = lsGet(key, []); state.totalPages = 1; setOffline(true); } else state.page--;
    }
    renderList();
  }
  function renderList() {
    var t = state.search ? 'Results for "' + state.search + '"' : (SECTIONS.find(function (s) { return s.id === state.cat; }) || SECTIONS[0]).name;
    if (!state.posts.length) {
      view.innerHTML = '<p class="empty">' + (state.search ? 'No stories match "' + esc(state.search) + '".' : 'No stories to show. Check your connection and try again.') + '</p>' + (state.search ? '' : '<button class="more" id="retryBtn">Try again</button>');
      if ($('#retryBtn')) $('#retryBtn').onclick = function () { loadList(true); };
      return;
    }
    var html = '<div class="meta" style="margin-bottom:10px">' + esc(t) + '</div>';
    html += state.posts.map(function (p, i) { return cardHTML(p, i === 0 && !state.search); }).join('');
    if (state.page < (state.totalPages || 1)) html += '<button class="more" id="moreBtn">Load older stories</button>';
    view.innerHTML = html;
    bindCards(state.posts);
    var mb = $('#moreBtn'); if (mb) mb.onclick = function () { mb.textContent = 'Loading...'; state.page++; loadList(false); };
  }

  /* ---------- article ---------- */
  function sanitize(html) {
    var doc = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html');
    doc.querySelectorAll('script,style,form,input,button,noscript,object,embed,link,meta,ins.adsbygoogle').forEach(function (n) { n.remove(); });
    doc.querySelectorAll('*').forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        if (/^on/i.test(a.name) || (/^(href|src)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
      });
      if (el.tagName === 'IMG') { el.setAttribute('loading', 'lazy'); if (el.getAttribute('data-src')) el.src = el.getAttribute('data-src'); el.removeAttribute('width'); el.removeAttribute('height'); }
      if (el.tagName === 'IFRAME' && !/youtube|vimeo/.test(el.src)) el.remove();
    });
    return doc.body.firstChild.innerHTML;
  }
  function isSaved(id) { return !!lsGet('saved', {})[id]; }
  function toggleSave(p) {
    var s = lsGet('saved', {});
    if (s[p.id]) delete s[p.id]; else s[p.id] = { savedAt: Date.now(), post: p };
    lsSet('saved', s);
    return !!s[p.id];
  }

  async function openPost(id, fromNotification) {
    pushHistory();
    setChrome('article');
    spinner(); window.scrollTo(0, 0);
    var saved = lsGet('saved', {})[id];
    var p = null;
    try {
      p = (await api('/posts/' + id + '?_embed=wp:featuredmedia&_fields=id,date,link,title,content,excerpt,categories,author,_links,_embedded')).body;
      setOffline(false);
      if (saved) { saved.post = p; var s = lsGet('saved', {}); s[id] = saved; lsSet('saved', s); }
    } catch (e) {
      if (saved) { p = saved.post; setOffline(true); }
    }
    if (!p) { view.innerHTML = '<p class="empty">This story could not be loaded. Check your connection and try again.</p>'; return; }
    var title = decode(p.title.rendered), lead = img(p, 'large'), c = catName(p);
    view.innerHTML = '<article class="article">' + (c ? '<div class="cat">' + esc(c) + '</div>' : '') +
      '<h1>' + esc(title) + '</h1><div class="meta">By ' + esc(author(p)) + ' &middot; ' + fmtDate(p.date) + '</div>' +
      '<div class="actions"><button class="btn primary" id="shareBtn">Share</button><button class="btn" id="saveBtn">' + (isSaved(p.id) ? 'Saved' : 'Save for offline') + '</button><button class="btn" id="webBtn">Open on website</button></div>' +
      (lead ? '<img class="lead" alt="" src="' + esc(lead) + '">' : '') +
      '<div class="content">' + sanitize(p.content && p.content.rendered) + '</div>' +
      '<div class="actions"><button class="btn primary" id="shareBtn2">Share this story</button></div></article>';
    var share = function () { shareLink(title, p.link); };
    $('#shareBtn').onclick = share; $('#shareBtn2').onclick = share;
    $('#webBtn').onclick = function () { openExternal(p.link); };
    $('#saveBtn').onclick = function () { var on = toggleSave(p); $('#saveBtn').textContent = on ? 'Saved' : 'Save for offline'; toast(on ? 'Saved for offline reading' : 'Removed from Saved'); };
    view.querySelectorAll('.content a[href]').forEach(function (a) {
      a.onclick = function (ev) { ev.preventDefault(); var h = a.getAttribute('href'); var m = h && h.match(/^https?:\/\/(www\.)?fintechtelex\.com\/\?p=(\d+)/); if (m) openPost(parseInt(m[2], 10)); else openExternal(a.href); };
    });
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }

  async function shareLink(title, url) {
    if (Share) { try { await Share.share({ title: title, text: title, url: url, dialogTitle: 'Share story' }); return; } catch (e) { return; } }
    if (navigator.share) { try { await navigator.share({ title: title, url: url }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) {}
  }
  // iOS: open web pages in Safari, outside the app, because the site shows ads and the iOS app has none
  function openExternal(url) { if (Browser && !ios) Browser.open({ url: url, toolbarColor: '#1E8A96' }); else window.open(url, '_blank'); }
  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg; t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + var(--ad, 0px));transform:translateX(-50%);background:#14212b;color:#fff;padding:10px 16px;border-radius:20px;font-size:14px;z-index:20';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }

  /* ---------- other tabs ---------- */
  function renderSections() {
    view.innerHTML = '<div class="section-grid">' + SECTIONS.map(function (s) { return '<button data-cat="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') + '</div>';
    view.querySelectorAll('button[data-cat]').forEach(function (b) {
      b.onclick = function () { state.cat = parseInt(b.getAttribute('data-cat'), 10); state.search = ''; go('home'); };
    });
  }
  function renderSaved() {
    var s = lsGet('saved', {}), list = Object.keys(s).map(function (k) { return s[k]; }).sort(function (a, b) { return b.savedAt - a.savedAt; }).map(function (x) { return x.post; });
    if (!list.length) { view.innerHTML = '<p class="empty">No saved stories yet.<br>Tap "Save for offline" on any story to read it later without data.</p>'; return; }
    view.innerHTML = '<div class="meta" style="margin-bottom:6px">' + list.length + ' saved ' + (list.length === 1 ? 'story' : 'stories') + ' &middot; available offline</div>' + list.map(function (p) { return cardHTML(p, false); }).join('');
    bindCards(list);
  }
  function renderData() {
    view.innerHTML = '<p class="meta" style="margin-top:0">Free tools from the Fintech Telex Africa Data Center.</p>' +
      DATA_TOOLS.map(function (d, i) { return '<button class="data-card" data-i="' + i + '"><b>' + esc(d.t) + '</b><span>' + esc(d.d) + '</span></button>'; }).join('') +
      '<p class="note">Data pages open in ' + (ios ? 'Safari' : 'an in-app browser') + ' and need an internet connection. Each page lists its sources and the date its figures were collected.</p>';
    view.querySelectorAll('.data-card').forEach(function (b) { b.onclick = function () { openExternal(DATA_TOOLS[+b.getAttribute('data-i')].url); }; });
  }
  function renderSettings() {
    var seg = function (name, opts, cur) { return '<div class="seg" data-name="' + name + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" class="' + (String(o[0]) === String(cur) ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
    view.innerHTML =
      '<div class="row"><label for="notifySw">Breaking news alerts<small>Get a notification when a new story is published.</small></label><input type="checkbox" class="switch" id="notifySw"' + (settings.notify ? ' checked' : '') + '></div>' +
      '<div class="row"><label>Theme</label>' + seg('theme', [['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], settings.theme) + '</div>' +
      '<div class="row"><label>Text size</label>' + seg('fontSize', [[15, 'A-'], [17, 'A'], [20, 'A+'], [23, 'A++']], settings.fontSize) + '</div>' +
      '<div class="row"><label>Clear offline copies<small>Removes saved stories and cached lists.</small></label><button class="btn" id="clearBtn" style="flex:0 0 auto">Clear</button></div>' +
      (AdMob ? '<div class="row"><label>Ad privacy choices<small>Review or change how ads use your data.</small></label><button class="btn" id="adPrivBtn" style="flex:0 0 auto">Open</button></div>' : '') +
      '<div class="actions" style="margin-top:18px"><button class="btn" id="privBtn">Privacy Policy</button><button class="btn" id="termsBtn">Terms</button><button class="btn" id="contactBtn">Contact us</button></div>' +
      '<p class="note">Fintech Telex covers fintech, crypto, business, technology, Nigeria news and politics, and the African diaspora. Content is for information only and is not financial, legal or investment advice.<br><br>Fintech Telex and OduwaCoin have a common affiliation.<br><br>Questions or feedback: editor@fintechtelex.com<br>App version 2.0.0</p>';
    $('#notifySw').onchange = async function (e) {
      settings.notify = e.target.checked;
      if (settings.notify) await askNotifyPermission(true);
      saveSettings();
    };
    view.querySelectorAll('.seg').forEach(function (g) {
      g.querySelectorAll('button').forEach(function (b) {
        b.onclick = function () {
          var n = g.getAttribute('data-name'), v = b.getAttribute('data-v');
          settings[n] = n === 'fontSize' ? parseInt(v, 10) : v; saveSettings(); applyTheme();
          g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        };
      });
    });
    $('#clearBtn').onclick = function () { Object.keys(localStorage).forEach(function (k) { if (k === 'saved' || k.indexOf('list:') === 0) localStorage.removeItem(k); }); toast('Offline copies cleared'); };
    if ($('#adPrivBtn')) $('#adPrivBtn').onclick = function () { AdMob.showPrivacyOptionsForm().catch(function () { toast('No ad privacy choices are needed in your region'); }); };
    $('#privBtn').onclick = function () { openExternal(SITE + '/privacy-policy/'); };
    $('#termsBtn').onclick = function () { openExternal(SITE + '/terms-and-conditions/'); };
    $('#contactBtn').onclick = function () { window.location.href = 'mailto:editor@fintechtelex.com?subject=Fintech%20Telex%20app'; };
  }

  async function askNotifyPermission(fromToggle) {
    if (!LN) return;
    try {
      var st = await LN.checkPermissions();
      if (st.display !== 'granted') st = await LN.requestPermissions();
      if (st.display !== 'granted' && fromToggle) toast('Turn on notifications for Fintech Telex in ' + (ios ? 'iPhone or iPad Settings' : 'Android settings'));
    } catch (e) {}
  }

  /* ---------- navigation ---------- */
  function setChrome(mode) {
    var article = mode === 'article';
    $('#backBtn').classList.toggle('hidden', !article && !state.search);
    $('#brandLogo').classList.toggle('hidden', article || !!state.search);
    $('#chips').classList.toggle('hidden', mode !== 'home');
    $('#searchBtn').classList.toggle('hidden', article);
    $('#title').textContent = article ? '' : ({ home: 'Fintech Telex', sections: 'Sections', saved: 'Saved', data: 'Data Center', settings: 'Settings' })[state.tab];
  }
  function pushHistory() { state.stack.push({ tab: state.tab, html: view.innerHTML, y: window.scrollY, posts: state.posts.slice(), page: state.page, cat: state.cat, search: state.search, total: state.totalPages }); }
  function back() {
    var s = state.stack.pop();
    if (!s) {
      if (state.search) { state.search = ''; $('#searchBar').classList.add('hidden'); go('home'); return true; }
      if (state.tab !== 'home') { go('home'); return true; }
      return false;
    }
    state.tab = s.tab; state.posts = s.posts; state.page = s.page; state.cat = s.cat; state.search = s.search; state.totalPages = s.total;
    setChrome(state.tab); setTabs();
    if (state.tab === 'home') { if (state.posts.length) renderList(); else loadList(true); } else if (state.tab === 'saved') { renderSaved(); } else { view.innerHTML = s.html; }
    window.scrollTo(0, s.y);
    return true;
  }
  function setTabs() { document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === state.tab); }); }
  function go(tab) {
    state.stack = []; state.tab = tab; setTabs(); setChrome(tab); window.scrollTo(0, 0);
    if (tab === 'home') { renderChips(); loadList(true); }
    else if (tab === 'sections') renderSections();
    else if (tab === 'saved') renderSaved();
    else if (tab === 'data') renderData();
    else renderSettings();
  }

  document.querySelectorAll('.tabs button').forEach(function (b) { b.onclick = function () { $('#searchBar').classList.add('hidden'); state.search = ''; go(b.getAttribute('data-tab')); }; });
  $('#backBtn').onclick = function () { back(); };
  $('#searchBtn').onclick = function () { var bar = $('#searchBar'); bar.classList.toggle('hidden'); if (!bar.classList.contains('hidden')) $('#searchInput').focus(); };
  $('#searchInput').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var q = e.target.value.trim(); if (!q) return;
      e.target.blur(); state.search = q; state.cat = 0; state.tab = 'home'; state.stack = []; setTabs(); setChrome('home'); renderChips(); loadList(true);
      $('#backBtn').classList.remove('hidden');
    }
  });
  if (AppP) {
    AppP.addListener('backButton', function () { if (!back()) AppP.exitApp(); });
    AppP.addListener('appUrlOpen', function (d) { var m = d.url && d.url.match(/[?&]p=(\d+)/); if (m) openPost(parseInt(m[1], 10)); });
  }
  if (LN) LN.addListener('localNotificationActionPerformed', function (a) { var id = a.notification && a.notification.extra && a.notification.extra.postId; if (id) openPost(parseInt(id, 10)); });


  /* ---------- ads (AdMob banner, with Google consent form where required) ---------- */
  async function startAds() {
    if (!AdMob) return;
    try {
      await AdMob.initialize({});
      try {
        var ci = await AdMob.requestConsentInfo();
        if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') ci = await AdMob.showConsentForm();
        if (ci && ci.canRequestAds === false) return;
      } catch (e) { return; /* consent could not be checked: show no ads this session */ }
      AdMob.addListener('bannerAdSizeChanged', function (sz) {
        var h = (sz && sz.height) || 0;
        document.documentElement.style.setProperty('--ad', h + 'px');
      });
      await AdMob.showBanner({ adId: BANNER_ID, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0 });
    } catch (e) { document.documentElement.style.setProperty('--ad', '0px'); }
  }

  /* iOS has no back button: swipe from the left edge to go back */
  if (ios) {
    var sx = null, sy = 0;
    document.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX < 28 ? t.clientX : null; sy = t.clientY; }, { passive: true });
    document.addEventListener('touchend', function (e) { if (sx === null) return; var t = e.changedTouches[0]; if (t.clientX - sx > 70 && Math.abs(t.clientY - sy) < 60) back(); sx = null; }, { passive: true });
    document.documentElement.classList.add('ios');
  }

  /* Called by native code when a news alert is tapped */
  window.ftOpenPost = function (id) { if (id) openPost(parseInt(id, 10), true); };

  applyTheme();
  saveSettings();
  setOffline(!navigator.onLine);
  go('home');
  startAds();
  if (settings.notify && !lsGet('askedNotify', false)) { lsSet('askedNotify', true); setTimeout(function () { askNotifyPermission(false); }, 4000); }
  if (window.__pendingPostId) { window.ftOpenPost(window.__pendingPostId); window.__pendingPostId = null; }
})();
