(function initChitroBulletproofAI() {
  if (window.__CMP_PRO_LOADED__) return;
  window.__CMP_PRO_LOADED__ = true;

  const AI_WORKER_URL = "https://chitro-ai.redstar287888.workers.dev";
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const cmpAudio = new Audio();
  cmpAudio.defaultPlaybackRate = 1.22;
  cmpAudio.playbackRate = 1.22;
  cmpAudio.preservesPitch = true;

  let recognition = null;
  let isCallActive = false;
  let isBotSpeaking = false;
  let isMicMuted = false;
  let isSpeakerMuted = false;
  let isMinimized = false;
  let callSeconds = 0;
  let callClockTimer = null;
  let speakFallbackTimer = null;
  let restartTimer = null;
  let speechSilenceTimer = null;

  let lastMatchedProducts = [];
  let activeContextProduct = null;
  let conversationHistory = [];

  function hookStorefrontModals() {
    if (typeof window.openDetailsModal === 'function' && !window.openDetailsModal.__cmpHooked) {
      const origOpenDet = window.openDetailsModal;
      window.openDetailsModal = function(id) {
        const prods = (typeof storeData !== 'undefined' && Array.isArray(storeData.products)) ? storeData.products : [];
        const found = prods.find(x => x.id === id);
        if (found) activeContextProduct = found;
        return origOpenDet.apply(this, arguments);
      };
      window.openDetailsModal.__cmpHooked = true;
    }
  }

  function mountChatbotUI() {
    ['cmAiLauncher', 'cmVoicePanel', 'cmpLauncher', 'cmpPanel', 'cmpStyles'].forEach(id => document.getElementById(id)?.remove());

    const style = document.createElement('style');
    style.id = 'cmpStyles';
    style.textContent = `
      .cmp-launcher{position:fixed;left:16px;bottom:20px;z-index:1045;display:flex;align-items:center;gap:12px;cursor:pointer;user-select:none}
      .cmp-ava-btn{position:relative;width:72px;height:72px;border-radius:50%;border:3px solid #a855f7;background:radial-gradient(circle at 30% 30%,#3b0764,#090514);box-shadow:0 12px 32px rgba(168,85,247,.55),0 0 0 3px rgba(255,255,255,.9);padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform .22s}
      .cmp-ava-btn:hover{transform:scale(1.08)}
      .cmp-ava-btn::before{content:'';position:absolute;inset:-8px;border-radius:50%;border:2.5px solid #c084fc;animation:cmpPulse 1.8s infinite ease-out;pointer-events:none}
      @keyframes cmpPulse{0%{transform:scale(.94);opacity:.92}100%{transform:scale(1.4);opacity:0}}
      .cmp-ava-ring{width:100%;height:100%;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#1a0b2e}
      .cmp-ava-ring img{width:100%;height:100%;object-fit:cover;object-position:36% 18%;display:block}
      .cmp-phone-pin{position:absolute;right:-2px;bottom:-2px;width:25px;height:25px;border-radius:50%;background:linear-gradient(135deg,#22c55e,#15803d);color:#fff;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:11px;box-shadow:0 3px 10px rgba(0,0,0,.35);z-index:2}
      .cmp-callout{position:relative;max-width:245px;background:linear-gradient(135deg,rgba(20,9,43,.96) 0%,rgba(59,7,100,.96) 65%,rgba(15,23,42,.96) 100%);backdrop-filter:blur(10px);color:#fff;padding:9px 14px;border-radius:15px;font-size:11.8px;font-weight:700;line-height:1.4;border:1.5px solid rgba(192,132,252,.78);box-shadow:0 12px 28px rgba(30,10,60,.45);display:flex;align-items:flex-start;gap:8px;animation:cmpFloat 2.6s ease-in-out infinite}
      .cmp-callout::before{content:'';position:absolute;left:-7px;top:50%;transform:translateY(-50%) rotate(45deg);width:11px;height:11px;background:#14092b;border-left:1.5px solid rgba(192,132,252,.78);border-bottom:1.5px solid rgba(192,132,252,.78)}
      .cmp-callout .cmp-dot{width:8px;height:8px;border-radius:50%;background:#22c55e;box-shadow:0 0 8px #22c55e;flex-shrink:0;margin-top:4px}
      @keyframes cmpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
      .cmp-panel{position:fixed;left:16px;bottom:18px;width:342px;max-width:calc(100vw - 24px);max-height:80vh;box-sizing:border-box;background:linear-gradient(165deg,rgba(16,7,36,.98) 0%,rgba(9,13,28,.98) 100%);backdrop-filter:blur(18px);color:#f8fafc;border:1.5px solid rgba(168,85,247,.55);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.65),0 0 30px rgba(168,85,247,.2);z-index:1065;display:none;flex-direction:column;overflow:hidden;animation:cmpOpen .22s ease}
      .cmp-panel.active{display:flex}
      .cmp-panel.minimized .cmp-quickbar,.cmp-panel.minimized .cmp-body,.cmp-panel.minimized .cmp-heard,.cmp-panel.minimized .cmp-foot{display:none!important}
      @keyframes cmpOpen{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
      .cmp-head{background:linear-gradient(135deg,#3b0764 0%,#1e1b4b 58%,#0c061c 100%);padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(192,132,252,.22)}
      .cmp-user{display:flex;align-items:center;gap:9px;min-width:0}
      .cmp-head-ava{width:42px;height:42px;border-radius:50%;border:2px solid #c084fc;overflow:hidden;flex-shrink:0;background:#1a0b2e;box-shadow:0 0 12px rgba(168,85,247,.5)}
      .cmp-head-ava img{width:100%;height:100%;object-fit:cover;object-position:36% 18%;display:block}
      .cmp-title-row{display:flex;align-items:center;gap:5px}
      .cmp-title-row h4{font-size:13px;font-weight:800;color:#fff;margin:0}
      .cmp-timer{background:rgba(34,197,94,.18);border:1px solid rgba(74,222,128,.4);color:#86efac;font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:50px;font-variant-numeric:tabular-nums}
      .cmp-status{font-size:10.5px;color:#d8b4fe;font-weight:600;display:flex;align-items:center;gap:5px;margin-top:2px}
      .cmp-waves{display:inline-flex;align-items:center;gap:2px;height:11px}
      .cmp-waves i{display:block;width:3px;height:4px;background:#4ade80;border-radius:2px}
      .cmp-panel.listening .cmp-waves i,.cmp-panel.speaking .cmp-waves i{animation:cmpWave .65s infinite ease-in-out alternate}
      .cmp-panel.speaking .cmp-waves i{background:#c084fc}
      .cmp-waves i:nth-child(2){animation-delay:.14s}.cmp-waves i:nth-child(3){animation-delay:.28s}.cmp-waves i:nth-child(4){animation-delay:.42s}
      @keyframes cmpWave{from{height:4px}to{height:12px}}
      .cmp-ctrl-btns{display:flex;align-items:center;gap:4px;flex-shrink:0}
      .cmp-icon-btn{width:28px;height:28px;border-radius:50%;border:1px solid rgba(192,132,252,.35);background:rgba(255,255,255,.08);color:#f3e8ff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11.5px}
      .cmp-icon-btn.off{background:#f59e0b;color:#07131f;border-color:#f59e0b}
      .cmp-hangup{background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;border:none;padding:5px 9px;border-radius:50px;font-size:10.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;box-shadow:0 4px 12px rgba(239,68,68,.42)}
      .cmp-quickbar{display:flex;gap:5px;padding:6px 10px;background:rgba(255,255,255,.03);border-bottom:1px solid rgba(192,132,252,.12);overflow-x:auto;scrollbar-width:none}
      .cmp-quickbar::-webkit-scrollbar{display:none}
      .cmp-qpill{background:rgba(168,85,247,.16);border:1px solid rgba(192,132,252,.36);color:#e9d5ff;padding:4px 9px;border-radius:50px;font-size:10.5px;font-weight:600;cursor:pointer;white-space:nowrap}
      .cmp-qpill:hover{background:#9333ea;color:#fff}
      .cmp-body{flex:1;padding:10px 11px;min-height:190px;max-height:310px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;scrollbar-width:thin}
      .cmp-msg{padding:8px 11px;border-radius:13px;font-size:12px;line-height:1.5;max-width:93%;word-break:break-word;white-space:pre-line}
      .cmp-msg.bot{align-self:flex-start;background:rgba(168,85,247,.15);border:1px solid rgba(192,132,252,.26);color:#f3e8ff;border-bottom-left-radius:4px}
      .cmp-msg.user{align-self:flex-end;background:linear-gradient(135deg,#9333ea,#6b21a8);color:#fff;border-bottom-right-radius:4px}
      .cmp-action-tag{display:inline-block;font-size:10px;font-weight:700;color:#86efac;background:rgba(34,197,94,.16);border:1px solid rgba(74,222,128,.35);padding:2px 8px;border-radius:50px;align-self:flex-start}
      .cmp-typing{align-self:flex-start;font-size:11.2px;color:#c084fc;font-style:italic;padding:3px 8px}
      .cmp-cards{display:flex;flex-direction:column;gap:6px}
      .cmp-pcard{display:flex;align-items:center;gap:9px;background:#fff;color:#0f172a;border-radius:12px;padding:7px;border:1px solid #e9d5ff;box-shadow:0 6px 16px rgba(0,0,0,.28)}
      .cmp-pcard img{width:50px;height:50px;object-fit:cover;border-radius:8px;flex-shrink:0;border:1px solid #e2e8f0;cursor:pointer}
      .cmp-pinfo{flex:1;min-width:0}
      .cmp-pinfo h5{font-size:11.5px;font-weight:700;color:#07131f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
      .cmp-pprice{display:flex;align-items:center;gap:5px;margin:2px 0 4px}
      .cmp-pprice b{font-size:12px;font-weight:800;color:#7e22ce}
      .cmp-pprice del{font-size:10px;color:#94a3b8}
      .cmp-pdisc{background:#fee2e2;color:#dc2626;font-size:9px;font-weight:700;padding:1px 4px;border-radius:4px}
      .cmp-pbtns{display:flex;gap:4px}
      .cmp-pbtns button{border:none;padding:4px 8px;border-radius:6px;font-size:10px;font-weight:700;cursor:pointer}
      .cmp-bdet{background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1!important}
      .cmp-bcrt{background:#7e22ce;color:#fff}
      .cmp-bord{background:#0ea646;color:#fff}
      .cmp-heard{font-size:11px;color:#86efac;font-weight:600;padding:4px 12px 5px;display:none;background:rgba(34,197,94,.08)}
      .cmp-foot{padding:8px 10px;background:rgba(6,3,16,.85);border-top:1px solid rgba(192,132,252,.2);display:flex;gap:6px;align-items:center}
      .cmp-foot input{flex:1;background:rgba(255,255,255,.08);border:1px solid rgba(192,132,252,.3);color:#fff;padding:7px 11px;border-radius:50px;font-size:11.8px;outline:none}
      .cmp-foot input::placeholder{color:#a78bfa;opacity:.8}
      .cmp-send-btn{background:linear-gradient(135deg,#a855f7,#7e22ce);color:#fff;border:none;width:32px;height:32px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11.5px}
      @media(max-width:768px){.cmp-launcher{left:10px;bottom:76px;gap:9px}.cmp-ava-btn{width:60px;height:60px}.cmp-callout{font-size:10.8px;padding:7px 10px;max-width:200px}.cmp-panel{left:10px;bottom:72px;width:calc(100vw - 20px);max-height:72vh}}
    `;
    document.head.appendChild(style);

    const svgFallback = `<svg viewBox="0 0 100 100" width="66" height="66" style="display:none"><circle cx="50" cy="50" r="49" fill="#1e0b36"/><path d="M18 37 L14 12 L35 24 Z M82 37 L86 12 L65 24 Z" fill="#18122b" stroke="#c084fc" stroke-width="2"/><path d="M20 48 C18 22,34 14,50 14 C66 14,82 22,80 48 L79 80 L21 80 Z" fill="#2e1065"/><path d="M27 45 C27 28,73 28,73 45 C73 62,62 71,50 71 C38 71,27 62,27 45 Z" fill="#ffe8db"/><ellipse cx="38" cy="49" rx="5.5" ry="6.5" fill="#fff"/><circle cx="38" cy="49.5" r="4" fill="#9333ea"/><circle cx="36.5" cy="47" r="1.6" fill="#fff"/><ellipse cx="62" cy="49" rx="5.5" ry="6.5" fill="#fff"/><circle cx="62" cy="49.5" r="4" fill="#9333ea"/><circle cx="60.5" cy="47" r="1.6" fill="#fff"/><ellipse cx="32" cy="56" rx="4" ry="2" fill="#fda4af"/><ellipse cx="68" cy="56" rx="4" ry="2" fill="#fda4af"/><path d="M45 60 Q50 66 55 60 Z" fill="#f43f5e"/><path d="M26 40 C29 20,71 20,74 40 C66 30,58 36,50 28 C42 36,34 30,26 40 Z" fill="#1e1b4b"/><rect x="17" y="40" width="7" height="16" rx="3.5" fill="#18122b" stroke="#c084fc" stroke-width="1.5"/><rect x="76" y="40" width="7" height="16" rx="3.5" fill="#18122b" stroke="#c084fc" stroke-width="1.5"/></svg>`;

    const launcher = document.createElement('div');
    launcher.id = 'cmpLauncher';
    launcher.className = 'cmp-launcher';
    launcher.innerHTML = `<button type="button" class="cmp-ava-btn" aria-label="Call AI"><div class="cmp-ava-ring"><img src="ai-girl.png" alt="Chitra AI" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">${svgFallback}</div><span class="cmp-phone-pin"><i class="fa-solid fa-phone"></i></span></button><div class="cmp-callout"><span class="cmp-dot"></span><span>আমাকে কল করুন, আমি আপনাকে সব ধরনের সাহায্য করতে পারব 📞</span></div>`;
    launcher.addEventListener('click', () => window.cmpStartCall());

    const panel = document.createElement('div');
    panel.id = 'cmpPanel';
    panel.className = 'cmp-panel';
    panel.innerHTML = `
      <div class="cmp-head">
        <div class="cmp-user">
          <div class="cmp-head-ava"><img src="ai-girl.png" alt="Chitra AI" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">${svgFallback.replace('width="66" height="66"', 'width="42" height="42"')}</div>
          <div><div class="cmp-title-row"><h4>চিত্রা • AI</h4><span class="cmp-timer" id="cmpTimer">00:00</span></div><div class="cmp-status"><span class="cmp-waves"><i></i><i></i><i></i><i></i></span><span id="cmpStatusTxt">কল কানেক্ট হচ্ছে...</span></div></div>
        </div>
        <div class="cmp-ctrl-btns">
          <button type="button" class="cmp-icon-btn" id="cmpMinBtn" title="ছোট/বড়"><i class="fa-solid fa-minus"></i></button>
          <button type="button" class="cmp-icon-btn" id="cmpSpkBtn" title="স্পিকার"><i class="fa-solid fa-volume-high"></i></button>
          <button type="button" class="cmp-icon-btn" id="cmpMicBtn" title="মাইক"><i class="fa-solid fa-microphone"></i></button>
          <button type="button" class="cmp-hangup" id="cmpHangBtn"><i class="fa-solid fa-phone-slash"></i> কাটুন</button>
        </div>
      </div>
      <div class="cmp-quickbar">
        <button type="button" class="cmp-qpill" data-q="watch dekhao">⌚ Watch</button>
        <button type="button" class="cmp-qpill" data-q="hoodie dekhao">🧥 Hoodie</button>
        <button type="button" class="cmp-qpill" data-q="pant dekhao">👖 Pant</button>
        <button type="button" class="cmp-qpill" data-q="500 takar moddhe dekhao">💸 ৫০০৳ মধ্যে</button>
        <button type="button" class="cmp-qpill" data-q="delivery charge koto">🚚 ডেলিভারি</button>
        <button type="button" class="cmp-qpill" data-q="order track korbo">📍 ট্র্যাকিং</button>
      </div>
      <div class="cmp-body" id="cmpBody"></div>
      <div class="cmp-heard" id="cmpHeard"></div>
      <form class="cmp-foot" id="cmpFootForm"><input type="text" id="cmpInput" placeholder="যেভাবে খুশি লিখুন বা বলুন..." autocomplete="off"><button type="submit" class="cmp-send-btn"><i class="fa-solid fa-paper-plane"></i></button></form>`;

    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    document.getElementById('cmpMinBtn').addEventListener('click', () => window.cmpToggleMinimize());
    document.getElementById('cmpSpkBtn').addEventListener('click', () => window.cmpToggleSpeaker());
    document.getElementById('cmpMicBtn').addEventListener('click', () => window.cmpToggleMic());
    document.getElementById('cmpHangBtn').addEventListener('click', () => window.cmpEndCall());
    document.getElementById('cmpFootForm').addEventListener('submit', (e) => window.cmpSendText(e));
    panel.querySelectorAll('.cmp-qpill').forEach(b => b.addEventListener('click', () => handleUserQuery(b.getAttribute('data-q'))));
    hookStorefrontModals();
  }

  const elLauncher = () => document.getElementById('cmpLauncher');
  const elPanel = () => document.getElementById('cmpPanel');
  const elBody = () => document.getElementById('cmpBody');
  const elStatus = () => document.getElementById('cmpStatusTxt');
  const elHeard = () => document.getElementById('cmpHeard');
  const elTimer = () => document.getElementById('cmpTimer');
  const normText = (s) => String(s || '').normalize('NFC').toLowerCase().trim();
  const safeEsc = (s) => (typeof esc === 'function' ? esc(s) : String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
  const safePrice = (n) => (typeof formatPrice === 'function' ? formatPrice(n) : Number(n || 0).toLocaleString('en-IN'));

  // অল-ইন-ওয়ান মাল্টি-ল্যাঙ্গুয়েজ ডিকশনারি
  const PRODUCT_MAP = {
    'ঘড়ি':'watch','ঘড়ি':'watch','ঘরি':'watch','গড়ি':'watch','গড়ি':'watch','ghori':'watch','ghory':'watch','gori':'watch','ওয়াচ':'watch','ওয়াচ':'watch','watch':'watch','watches':'watch','smartwatch':'watch','smart watch':'watch',
    'হুডি':'hoodie','হুদি':'hoodie','উডি':'hoodie','hudi':'hoodie','hudie':'hoodie','hoody':'hoodie','hoodie':'hoodie','জ্যাকেট':'jacket','jaket':'jacket','jacket':'jacket','শীতের':'winter','shiter':'winter','winter':'winter','sweater':'winter',
    'প্যান্ট':'pant','পেন্ট':'pant','pant':'pant','pants':'pant','trouser':'pant','ট্রাউজার':'pant','জিন্স':'pant','jeans':'pant','গ্যাবার্ডিন':'pant','gabardine':'pant',
    'শার্ট':'shirt','shirt':'shirt','tshirt':'shirt','টিশার্ট':'shirt','পাঞ্জাবি':'panjabi','পাঞ্জাবী':'panjabi','panjabi':'panjabi','punjabi':'panjabi','কাতুয়া':'katua','katua':'katua',
    'জুতা':'shoe','juta':'shoe','shoe':'shoe','shoes':'shoe','ব্যাগ':'bag','bag':'bag','হেডফোন':'headphone','headphone':'headphone','ইয়ারবাডস':'earbuds','earbuds':'earbuds','airpods':'earbuds',
    'বাচ্চা':'baby','বাচ্চাদের':'baby','baccha':'baby','baby':'baby','kids':'baby','toy':'baby','পানি':'water','ফিল্টার':'purifier','purifier':'purifier','ফ্যান':'fan','fan':'fan','ট্রিমার':'trimmer','trimmer':'trimmer'
  };

  const FILLERS = new Set(['ami','amar','amake','amk','tumi','tomar','apni','apnar','ekta','akta','kono','ache','ase','hobe','korbo','koro','chai','lagbe','dekhao','dekhaw','dekha','dekhte','dao','daw','koto','dam','taka','tk','ei','oi','eta','oita','etar','tar','ta','ti','ki','vai','bhai','apu','details','detail','bistarito','order','kinbo','nibo','and','the','for','show','me','give','need','want','price','please','plz','pls','somporke','bepare','khulun','open','দেখাও','দেখান','একটা','এটা','এটার','তার','দাম','কত','আছে','চাই','বিস্তারিত','অর্ডার','দাও','দিন','বলেন','বলো','একটু']);

  /* শক্তিশালী লোকাল সার্চ: যেকোনো ৩,০৫৪টি পণ্যের ভেতরে তাৎক্ষণিক ম্যাচ করে */
  function robustSearch(products, queryText, maxPrice = null) {
    const clean = normText(queryText).replace(/[^\u0980-\u09FFa-z0-9\s-]/gi, ' ');
    const rawWords = clean.split(/\s+/).filter(w => w.length >= 2 && !FILLERS.has(w) && (!maxPrice || w !== String(maxPrice)));
    
    // কি-ওয়ার্ডগুলোকে জেনুইন ইংরেজি/বাংলাতে ম্যাপিং করা
    const searchTerms = [];
    rawWords.forEach(w => {
      searchTerms.push(w);
      if (PRODUCT_MAP[w]) searchTerms.push(PRODUCT_MAP[w]);
    });
    const terms = [...new Set(searchTerms)];

    if (!terms.length && !maxPrice) return [];

    const scored = [];
    for (const p of products) {
      const name = normText(p.name || '');
      const cat = normText(p.category || '');
      const sku = normText(p.sku || '');
      const id = normText(p.id || '');
      const spec = normText(p.shortSpec || '');
      let score = 0;
      let hits = 0;

      for (const t of terms) {
        if (sku === t || id === t) { score += 70; hits++; continue; }
        if (name.includes(t)) { score += 25; hits++; continue; }
        if (cat.includes(t)) { score += 18; hits++; continue; }
        if (spec.includes(t)) { score += 5; hits++; continue; }
      }
      if (terms.length >= 2 && hits >= 2) score += 40;
      if (score >= 10) scored.push({ p, score, hits });
    }

    scored.sort((a, b) => {
      if (b.hits !== a.hits) return b.hits - a.hits;
      if (b.score !== a.score) return b.score - a.score;
      return Number(a.p.price) - Number(b.p.price);
    });

    let result = scored.map(x => x.p);
    if (!result.length && maxPrice) {
      result = products.filter(p => Number(p.price) <= maxPrice).sort((a,b) => Number(b.price) - Number(a.price));
    } else if (maxPrice && result.length) {
      const under = result.filter(p => Number(p.price) <= maxPrice);
      if (under.length) result = under;
    }
    return result;
  }

  function syncStorefront(terms, list) {
    if (!list || !list.length) return;
    const sInp = document.getElementById('searchInput');
    const nameLow = normText(list[0].name || '');
    const hit = terms.find(w => nameLow.includes(w));
    if (hit && sInp) {
      if (typeof activeCategory !== 'undefined') window.activeCategory = 'ALL';
      sInp.value = hit;
      if (typeof renderProducts === 'function') renderProducts();
    } else if (list[0].category && typeof filterByCategory === 'function') {
      filterByCategory(list[0].category);
    }
  }

  function setPanelState(mode, statusText) {
    const p = elPanel();
    if (!p) return;
    p.classList.remove('listening', 'speaking');
    if (mode) p.classList.add(mode);
    if (elStatus()) elStatus().textContent = statusText;
  }

  function appendMsg(role, text, products = [], actionBadge = '') {
    const box = elBody();
    if (!box) return;
    if (actionBadge) {
      const tag = document.createElement('span');
      tag.className = 'cmp-action-tag';
      tag.textContent = actionBadge;
      box.appendChild(tag);
    }
    const div = document.createElement('div');
    div.className = 'cmp-msg ' + role;
    div.textContent = text;
    box.appendChild(div);

    if (products && products.length) {
      const wrap = document.createElement('div');
      wrap.className = 'cmp-cards';
      wrap.innerHTML = products.slice(0, 4).map((p, idx) => {
        const img = (typeof getProductImages === 'function' ? getProductImages(p)[0] : p.image) || '';
        const disc = (p.oldPrice && p.oldPrice > p.price) ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
        return `<div class="cmp-pcard"><img src="${img}" alt="${safeEsc(p.name)}" onclick="openDetailsModal('${p.id}')"><div class="cmp-pinfo"><h5 onclick="openDetailsModal('${p.id}')">${idx + 1}. ${safeEsc(p.name)}</h5><div class="cmp-pprice"><b>৳ ${safePrice(p.price)}</b>${p.oldPrice ? `<del>৳ ${safePrice(p.oldPrice)}</del>` : ''}${disc > 0 ? `<span class="cmp-pdisc">-${disc}%</span>` : ''}</div><div class="cmp-pbtns"><button type="button" class="cmp-bdet" onclick="openDetailsModal('${p.id}')">Details</button><button type="button" class="cmp-bcrt" onclick="addToCart('${p.id}')">+ Cart</button><button type="button" class="cmp-bord" onclick="openOrderModal('${p.id}')">Order</button></div></div></div>`;
      }).join('');
      box.appendChild(wrap);
    }
    box.scrollTop = box.scrollHeight;
  }

  function showTyping(lbl = '✨ চিত্রা খুঁজছে...') {
    removeTyping();
    const t = document.createElement('div');
    t.id = 'cmpTypingNode';
    t.className = 'cmp-typing';
    t.textContent = lbl;
    elBody()?.appendChild(t);
    if (elBody()) elBody().scrollTop = elBody().scrollHeight;
  }
  function removeTyping() { document.getElementById('cmpTypingNode')?.remove(); }

  function getBestBengaliVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return voices.find(v => /bn[-_]?bd/i.test(v.lang)) || voices.find(v => /bn[-_]?in/i.test(v.lang)) || voices.find(v => /^bn/i.test(v.lang)) || voices.find(v => /bengali|bangla|বাংলা/i.test(v.name || '')) || null;
  }

  function cleanSpeech(t) {
    return String(t || '').replace(/[*_`#📞🎙️⌚🧥👖💸🚚📍✨📦💰📏📋✅]/g, '').replace(/৳/g, ' টাকা ').replace(/\bDetails\b/gi, 'বিস্তারিত').replace(/\bOrder\b/gi, 'অর্ডার').replace(/\s+/g, ' ').trim();
  }

  function playCloudTTS(speechText, onDone) {
    if (!AI_WORKER_URL) { onDone(); return; }
    const parts = speechText.split(/(?<=[।!?.,])\s+/);
    const chunks = [];
    let cur = '';
    for (const p of parts) {
      if ((cur + ' ' + p).trim().length <= 175) cur = (cur + ' ' + p).trim();
      else { if (cur) chunks.push(cur); cur = p.slice(0, 175); }
    }
    if (cur) chunks.push(cur);
    let idx = 0;
    const next = () => {
      if (!isCallActive || isSpeakerMuted || idx >= chunks.length) { onDone(); return; }
      cmpAudio.src = `${AI_WORKER_URL}?tts=${encodeURIComponent(chunks[idx++])}`;
      cmpAudio.defaultPlaybackRate = 1.22;
      cmpAudio.playbackRate = 1.22;
      cmpAudio.preservesPitch = true;
      cmpAudio.onplay = () => { cmpAudio.playbackRate = 1.22; };
      cmpAudio.onended = next;
      cmpAudio.onerror = next;
      cmpAudio.play().catch(onDone);
    };
    next();
  }

  function speakReply(text, afterDone) {
    clearTimeout(speakFallbackTimer);
    if (!isCallActive) return;
    const finish = () => {
      clearTimeout(speakFallbackTimer);
      isBotSpeaking = false;
      if (!isCallActive) return;
      if (typeof afterDone === 'function') afterDone();
      else startListeningLoop();
    };
    if (isSpeakerMuted) {
      if (typeof afterDone === 'function') setTimeout(finish, 600);
      else startListeningLoop();
      return;
    }
    const speechText = cleanSpeech(text);
    isBotSpeaking = true;
    clearTimeout(speechSilenceTimer);
    try { if (recognition) recognition.abort(); } catch (e) {}
    try { cmpAudio.pause(); } catch (e) {}
    setPanelState('speaking', 'বাংলায় কথা বলছে...');

    const bnVoice = getBestBengaliVoice();
    if (!bnVoice) { playCloudTTS(speechText, finish); return; }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(speechText);
      utter.voice = bnVoice;
      utter.lang = bnVoice.lang || 'bn-BD';
      utter.rate = 1.18;
      utter.pitch = 1.1;
      utter.onend = finish;
      utter.onerror = () => playCloudTTS(speechText, finish);
      window.speechSynthesis.speak(utter);
      speakFallbackTimer = setTimeout(finish, Math.min(11000, Math.max(2000, speechText.length * 85)));
    } catch (e) { playCloudTTS(speechText, finish); }
  }

  function startListeningLoop() {
    clearTimeout(restartTimer);
    clearTimeout(speechSilenceTimer);
    if (!isCallActive || isBotSpeaking || isMicMuted) {
      if (isMicMuted && isCallActive) setPanelState('', 'মাইক মিউট করা আছে');
      return;
    }
    if (!SpeechRec) { setPanelState('', 'টাইপ করে কথা বলুন'); return; }

    try {
      if (recognition) { try { recognition.abort(); } catch (e) {} }
      recognition = new SpeechRec();
      recognition.lang = 'bn-BD';
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;
      let committed = '', interim = '';

      const submitSpeech = () => {
        clearTimeout(speechSilenceTimer);
        const full = (committed + ' ' + interim).trim();
        committed = ''; interim = '';
        if (elHeard()) elHeard().style.display = 'none';
        if (full) { try { recognition.abort(); } catch (e) {} handleUserQuery(full); }
      };

      recognition.onstart = () => { if (isCallActive && !isBotSpeaking) setPanelState('listening', 'কল কানেক্টেড • শুনছি...'); };
      recognition.onresult = (ev) => {
        if (!isCallActive || isBotSpeaking) return;
        let f = '', m = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const t = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) f += t + ' '; else m += t;
        }
        if (f) committed = (committed + ' ' + f).trim();
        interim = m.trim();
        const preview = (committed + ' ' + interim).trim();
        if (elHeard()) {
          elHeard().style.display = preview ? 'block' : 'none';
          elHeard().textContent = preview ? `🎙️ শুনছি: "${preview}"` : '';
        }
        clearTimeout(speechSilenceTimer);
        if (preview) speechSilenceTimer = setTimeout(submitSpeech, 1400);
      };
      recognition.onerror = (ev) => {
        if (!isCallActive || isBotSpeaking) return;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          isMicMuted = true;
          const mb = document.getElementById('cmpMicBtn');
          if (mb) { mb.classList.add('off'); mb.innerHTML = '<i class="fa-solid fa-microphone-slash"></i>'; }
          setPanelState('', 'মাইক পারমিশন নেই (লিখুন)');
          return;
        }
        restartTimer = setTimeout(startListeningLoop, 350);
      };
      recognition.onend = () => {
        const left = (committed + ' ' + interim).trim();
        if (left && isCallActive && !isBotSpeaking) { submitSpeech(); return; }
        if (elHeard()) elHeard().style.display = 'none';
        if (isCallActive && !isBotSpeaking && !isMicMuted) restartTimer = setTimeout(startListeningLoop, 280);
      };
      recognition.start();
    } catch (e) { restartTimer = setTimeout(startListeningLoop, 600); }
  }

  /* মুখ্য হ্যান্ডলার: ইউজার যাই বলুক সাথে সাথে আসল প্রোডাক্ট দেখাবে */
  async function handleUserQuery(rawText) {
    const text = rawText.trim();
    if (!text) return;
    hookStorefrontModals();
    appendMsg('user', text);

    const low = normText(text);
    const s = typeof getSettings === 'function' ? getSettings() : {};
    const products = (typeof storeData !== 'undefined' && Array.isArray(storeData.products)) ? storeData.products : [];

    // ১. নিশ্চিত কল কাটা
    if (/^(bye|goodbye|কল কাট|রাখছি|রাখো|বাই|rakhchi|rakho)$/i.test(low)) {
      const msg = 'ধন্যবাদ! চিত্র মার্ট বিডির সাথে থাকার জন্য কৃতজ্ঞতা। ভালো থাকবেন!';
      appendMsg('bot', msg);
      speakReply(msg, () => window.cmpEndCall(true));
      return;
    }

    // ২. স্টোরের ইনফরমেশন দ্রুত রেসপন্স
    if (/(deliver|delivar|charge|charj|shipping|courier|khoroch|koy din|koydin|koto din|kotodin|kobe pabo|dhakar baire|dhakar vitore|ডেলিভারি|চার্জ|কুরিয়ার|কত দিন|কবে পাব)/i.test(low)) {
      const msg = `ঢাকার ভেতরে চার্জ ${s.dhakaCharge || 70} টাকা এবং বাইরে ${s.outsideCharge || 130} টাকা। ২৪ থেকে ৭২ ঘণ্টায় ডেলিভারি পাবেন।`;
      appendMsg('bot', msg); speakReply(msg); return;
    }
    if (/(payment|pay\b|bkash|bikash|nagad|nogod|cod|cash on|ogrim|advance|পেমেন্ট|বিকাশ|নগদ|ক্যাশ অন|অগ্রিম)/i.test(low)) {
      const msg = `ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিতে পারবেন, অথবা বিকাশ ও নগদ (${s.bkash || '01999928788'}) নম্বরেও পেমেন্ট করতে পারবেন।`;
      appendMsg('bot', msg); speakReply(msg); return;
    }
    if (/(track|order kothay|parcel kothay|ট্র্যাক|অর্ডার কোথায়)/i.test(low)) {
      if (typeof openTrackSearchModal === 'function') openTrackSearchModal();
      const msg = `অর্ডার ট্র্যাক করার বক্স খুলে দিয়েছি। আপনার অর্ডার আইডি দিয়ে ট্র্যাকিং দেখতে পারবেন।`;
      appendMsg('bot', msg); speakReply(msg); return;
    }

    // ৩. বাজেটের সংখ্যা বের করা
    const budgetMatch = low.match(/(\d+)\s*(?:টাকা|টাকার|taka|takar|tk|budget|বাজেট)/i) || low.match(/(?:under|below|within|মধ্যে|নিচে|কম)\s*(\d+)/i);
    const detectedBudget = budgetMatch ? Number(budgetMatch[1]) : null;

    // ৪. লাইভ সার্চ: ৩,০৫৪টি পণ্যের ভেতরে তাৎক্ষণিক চেক
    const localMatches = robustSearch(products, text, detectedBudget);

    // ৫. যদি ইউজার কোনো পণ্যের বিবরণ/ডিটেইলস চায়
    const isDetailsQuery = /(detail|bistarito|bornona|spec|সাইজ|বিবরণ|ডিটেইল|দাম কত|price koto|kemon)/i.test(low);
    const targetProd = localMatches.length ? localMatches[0] : (activeContextProduct || (lastMatchedProducts.length ? lastMatchedProducts[0] : null));

    if (isDetailsQuery && targetProd) {
      if (typeof openDetailsModal === 'function') openDetailsModal(targetProd.id);
      activeContextProduct = targetProd;
      lastMatchedProducts = [targetProd];
      if (window.innerWidth <= 768 && !isMinimized) window.cmpToggleMinimize(true);

      const msg = `${targetProd.name}-এর দাম ${targetProd.price} টাকা। স্ক্রিনে পুরো বিস্তারিত ও অর্ডার বাটন খুলে দিয়েছি!`;
      appendMsg('bot', msg, [targetProd], `✅ ${targetProd.name.slice(0, 24)}... এর বিবরণ খোলা হয়েছে`);
      speakReply(msg);
      return;
    }

    // ৬. পণ্য পাওয়া গেলে স্ক্রিনে এবং চ্যাটে সাথে সাথে দেখাবে!
    if (localMatches.length > 0) {
      lastMatchedProducts = localMatches.slice(0, 4);
      activeContextProduct = localMatches[0];

      // পেছনের মেইন স্টোরকে সাথে সাথে ফিল্টার করে ঘড়ি/হুডি নিয়ে আসবে
      const cleanWords = low.split(/\s+/).filter(w => w.length >= 2 && !FILLERS.has(w));
      syncStorefront(cleanWords, localMatches);

      const top = localMatches[0];
      const count = localMatches.length;
      const msg = `আপনার জন্য ${count}টি পণ্য পেয়েছি! যেমন ${top.name} মাত্র ৳${top.price}। নিচে প্রোডাক্ট কার্ড থেকে Details বা Order Now বাটনে চাপুন:`;
      
      appendMsg('bot', msg, localMatches.slice(0, 4), `🔍 ${count}টি পণ্য পাওয়া গেছে`);
      speakReply(`আপনার জন্য ${count}টি পণ্য পেয়েছি! প্রথমটির দাম ${top.price} টাকা। স্ক্রিনে দেখুন!`);
      return;
    }

    // ৭. যদি সরাসরি কোনো নির্দিষ্ট পণ্য না মেলে, তখন Cloudflare Gemini AI দিয়ে উত্তর দেবে
    showTyping('✨ চিত্রা ভাবছে...');
    setPanelState('speaking', 'AI ভাবছে...');

    try {
      const sample = products.slice(0, 15).map(p => `${p.name} (৳${p.price}, ${p.category})`).join('; ');
      const res = await fetch(AI_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, context: `Sample products: ${sample}` })
      });
      removeTyping();
      if (res.ok) {
        const data = await res.json();
        if (data && data.reply) {
          appendMsg('bot', data.reply);
          speakReply(data.reply);
          return;
        }
      }
    } catch (e) {
      removeTyping();
    }

    // ৮. ফলব্যাক
    const fallbackMsg = `দুঃখিত, "${text}" নামে কোনো পণ্য খুঁজে পাইনি। আপনি ঘড়ি (Watch), হুডি (Hoodie), বা প্যান্ট (Pant) দেখতে পারেন—কী দেখতে চান বলুন?`;
    appendMsg('bot', fallbackMsg);
    speakReply(fallbackMsg);
  }

  function startCallClock() {
    clearInterval(callClockTimer); callSeconds = 0;
    if (elTimer()) elTimer().textContent = '00:00';
    callClockTimer = setInterval(() => {
      callSeconds++;
      if (elTimer()) elTimer().textContent = `${String(Math.floor(callSeconds / 60)).padStart(2, '0')}:${String(callSeconds % 60).padStart(2, '0')}`;
    }, 1000);
  }

  window.cmpToggleMinimize = function(forceMin) {
    isMinimized = typeof forceMin === 'boolean' ? forceMin : !isMinimized;
    elPanel()?.classList.toggle('minimized', isMinimized);
    const btn = document.getElementById('cmpMinBtn');
    if (btn) btn.innerHTML = isMinimized ? '<i class="fa-solid fa-up-right-and-down-left-from-center"></i>' : '<i class="fa-solid fa-minus"></i>';
  };

  window.cmpStartCall = function() {
    if (isCallActive) return;
    hookStorefrontModals();
    isCallActive = true; isMicMuted = false; isMinimized = false; conversationHistory = [];
    elPanel()?.classList.remove('minimized');
    const minB = document.getElementById('cmpMinBtn'); if (minB) minB.innerHTML = '<i class="fa-solid fa-minus"></i>';
    const mb = document.getElementById('cmpMicBtn'); if (mb) { mb.classList.remove('off'); mb.innerHTML = '<i class="fa-solid fa-microphone"></i>'; }
    if (elLauncher()) elLauncher().style.display = 'none';
    if (elPanel()) elPanel().classList.add('active');
    if (elBody()) elBody().innerHTML = '';
    startCallClock();

    const greet = 'হ্যালো! চিত্র মার্ট বিডিতে স্বাগতম। আমি চিত্রা, আপনি যা দেখতে বা জানতে চান বলুন—আমি সাথে সাথে বের করে দিচ্ছি!';
    appendMsg('bot', greet); speakReply(greet);
  };

  window.cmpEndCall = function(skipAudio = false) {
    isCallActive = false; isBotSpeaking = false;
    clearInterval(callClockTimer); clearTimeout(speakFallbackTimer); clearTimeout(restartTimer); clearTimeout(speechSilenceTimer);
    try { if (recognition) recognition.abort(); } catch (e) {}
    if (!skipAudio && 'speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    if (!skipAudio) { try { cmpAudio.pause(); cmpAudio.currentTime = 0; } catch (e) {} }
    if (elPanel()) elPanel().classList.remove('active', 'listening', 'speaking', 'minimized');
    if (elLauncher()) elLauncher().style.display = 'flex';
  };

  window.cmpToggleMic = function() {
    isMicMuted = !isMicMuted;
    const btn = document.getElementById('cmpMicBtn');
    if (btn) { btn.classList.toggle('off', isMicMuted); btn.innerHTML = isMicMuted ? '<i class="fa-solid fa-microphone-slash"></i>' : '<i class="fa-solid fa-microphone"></i>'; }
    if (isMicMuted) { clearTimeout(speechSilenceTimer); try { if (recognition) recognition.abort(); } catch (e) {} setPanelState('', 'মাইক মিউট করা আছে'); }
    else if (!isBotSpeaking) startListeningLoop();
  };

  window.cmpToggleSpeaker = function() {
    isSpeakerMuted = !isSpeakerMuted;
    const btn = document.getElementById('cmpSpkBtn');
    if (btn) { btn.classList.toggle('off', isSpeakerMuted); btn.innerHTML = isSpeakerMuted ? '<i class="fa-solid fa-volume-xmark"></i>' : '<i class="fa-solid fa-volume-high"></i>'; }
    if (isSpeakerMuted) {
      if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      try { cmpAudio.pause(); cmpAudio.currentTime = 0; } catch (e) {}
      isBotSpeaking = false; startListeningLoop();
    }
  };

  window.cmpSendText = function(e) {
    e.preventDefault();
    const inp = document.getElementById('cmpInput');
    if (!inp || !inp.value.trim()) return;
    const txt = inp.value.trim(); inp.value = '';
    handleUserQuery(txt);
  };

  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }
  if (document.body) mountChatbotUI();
  else window.addEventListener('DOMContentLoaded', mountChatbotUI);
})();
