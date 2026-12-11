(function initChitroProChatbotFile() {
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
  let callSeconds = 0;
  let callClockTimer = null;
  let speakFallbackTimer = null;
  let restartTimer = null;
  let speechSilenceTimer = null;
  let lastMatchedProducts = [];

  function mountChatbotUI() {
    ['cmAiLauncher', 'cmVoicePanel', 'cmpLauncher', 'cmpPanel', 'cmpStyles'].forEach(id => {
      document.getElementById(id)?.remove();
    });

    const style = document.createElement('style');
    style.id = 'cmpStyles';
    style.textContent = `
      .cmp-launcher{position:fixed;left:16px;bottom:20px;z-index:1045;display:flex;align-items:center;gap:12px;cursor:pointer;user-select:none}
      .cmp-ava-btn{position:relative;width:72px;height:72px;border-radius:50%;border:3px solid #a855f7;background:radial-gradient(circle at 30% 30%,#3b0764,#090514);box-shadow:0 12px 32px rgba(168,85,247,.55),0 0 0 3px rgba(255,255,255,.9);padding:0;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform .22s ease}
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
      .cmp-panel{position:fixed;left:18px;bottom:20px;width:370px;max-width:calc(100vw - 24px);max-height:82vh;background:linear-gradient(165deg,rgba(16,7,36,.98) 0%,rgba(9,13,28,.98) 100%);backdrop-filter:blur(18px);color:#f8fafc;border:1.5px solid rgba(168,85,247,.52);border-radius:22px;box-shadow:0 28px 65px rgba(0,0,0,.65),0 0 32px rgba(168,85,247,.2);z-index:1065;display:none;flex-direction:column;overflow:hidden;animation:cmpOpen .25s ease}
      .cmp-panel.active{display:flex}
      @keyframes cmpOpen{from{opacity:0;transform:translateY(20px) scale(.95)}to{opacity:1;transform:translateY(0) scale(1)}}
      .cmp-head{background:linear-gradient(135deg,#3b0764 0%,#1e1b4b 58%,#0c061c 100%);padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(192,132,252,.22)}
      .cmp-user{display:flex;align-items:center;gap:10px;min-width:0}
      .cmp-head-ava{width:46px;height:46px;border-radius:50%;border:2px solid #c084fc;overflow:hidden;flex-shrink:0;background:#1a0b2e;box-shadow:0 0 14px rgba(168,85,247,.5)}
      .cmp-head-ava img{width:100%;height:100%;object-fit:cover;object-position:36% 18%;display:block}
      .cmp-title-row{display:flex;align-items:center;gap:6px}
      .cmp-title-row h4{font-size:13.5px;font-weight:800;color:#fff;margin:0}
      .cmp-timer{background:rgba(34,197,94,.18);border:1px solid rgba(74,222,128,.4);color:#86efac;font-size:10px;font-weight:700;padding:1px 7px;border-radius:50px;font-variant-numeric:tabular-nums}
      .cmp-status{font-size:11px;color:#d8b4fe;font-weight:600;display:flex;align-items:center;gap:6px;margin-top:2px}
      .cmp-waves{display:inline-flex;align-items:center;gap:2px;height:12px}
      .cmp-waves i{display:block;width:3px;height:4px;background:#4ade80;border-radius:2px}
      .cmp-panel.listening .cmp-waves i,.cmp-panel.speaking .cmp-waves i{animation:cmpWave .65s infinite ease-in-out alternate}
      .cmp-panel.speaking .cmp-waves i{background:#c084fc}
      .cmp-waves i:nth-child(2){animation-delay:.14s}.cmp-waves i:nth-child(3){animation-delay:.28s}.cmp-waves i:nth-child(4){animation-delay:.42s}
      @keyframes cmpWave{from{height:4px}to{height:13px}}
      .cmp-ctrl-btns{display:flex;align-items:center;gap:5px;flex-shrink:0}
      .cmp-icon-btn{width:30px;height:30px;border-radius:50%;border:1px solid rgba(192,132,252,.35);background:rgba(255,255,255,.08);color:#f3e8ff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:12px}
      .cmp-icon-btn.off{background:#f59e0b;color:#07131f;border-color:#f59e0b}
      .cmp-hangup{background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff;border:none;padding:6px 11px;border-radius:50px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;box-shadow:0 4px 12px rgba(239,68,68,.42)}
      .cmp-quickbar{display:flex;gap:5px;padding:7px 10px;background:rgba(255,255,255,.03);border-bottom:1px solid rgba(192,132,252,.12);overflow-x:auto;scrollbar-width:none}
      .cmp-quickbar::-webkit-scrollbar{display:none}
      .cmp-qpill{background:rgba(168,85,247,.16);border:1px solid rgba(192,132,252,.36);color:#e9d5ff;padding:4px 10px;border-radius:50px;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap}
      .cmp-qpill:hover{background:#9333ea;color:#fff}
      .cmp-body{flex:1;padding:12px;min-height:210px;max-height:330px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;scrollbar-width:thin}
      .cmp-msg{padding:9px 12px;border-radius:14px;font-size:12.2px;line-height:1.5;max-width:91%;word-break:break-word}
      .cmp-msg.bot{align-self:flex-start;background:rgba(168,85,247,.15);border:1px solid rgba(192,132,252,.26);color:#f3e8ff;border-bottom-left-radius:4px}
      .cmp-msg.user{align-self:flex-end;background:linear-gradient(135deg,#9333ea,#6b21a8);color:#fff;border-bottom-right-radius:4px}
      .cmp-typing{align-self:flex-start;font-size:11.5px;color:#c084fc;font-style:italic;padding:3px 8px}
      .cmp-cards{display:flex;flex-direction:column;gap:7px}
      .cmp-pcard{display:flex;align-items:center;gap:10px;background:#fff;color:#0f172a;border-radius:13px;padding:8px;border:1px solid #e9d5ff;box-shadow:0 6px 16px rgba(0,0,0,.28)}
      .cmp-pcard img{width:54px;height:54px;object-fit:cover;border-radius:9px;flex-shrink:0;border:1px solid #e2e8f0;cursor:pointer}
      .cmp-pinfo{flex:1;min-width:0}
      .cmp-pinfo h5{font-size:12px;font-weight:700;color:#07131f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
      .cmp-pprice{display:flex;align-items:center;gap:6px;margin:2px 0 5px}
      .cmp-pprice b{font-size:12.5px;font-weight:800;color:#7e22ce}
      .cmp-pprice del{font-size:10.5px;color:#94a3b8}
      .cmp-pdisc{background:#fee2e2;color:#dc2626;font-size:9.5px;font-weight:700;padding:1px 5px;border-radius:4px}
      .cmp-pbtns{display:flex;gap:5px}
      .cmp-pbtns button{border:none;padding:4px 9px;border-radius:6px;font-size:10.5px;font-weight:700;cursor:pointer}
      .cmp-bdet{background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1!important}
      .cmp-bcrt{background:#7e22ce;color:#fff}
      .cmp-bord{background:#0ea646;color:#fff}
      .cmp-heard{font-size:11.5px;color:#86efac;font-weight:600;padding:4px 12px 6px;display:none;background:rgba(34,197,94,.08)}
      .cmp-foot{padding:9px 10px;background:rgba(6,3,16,.85);border-top:1px solid rgba(192,132,252,.2);display:flex;gap:7px;align-items:center}
      .cmp-foot input{flex:1;background:rgba(255,255,255,.08);border:1px solid rgba(192,132,252,.3);color:#fff;padding:8px 12px;border-radius:50px;font-size:12px;outline:none}
      .cmp-foot input::placeholder{color:#a78bfa;opacity:.8}
      .cmp-send-btn{background:linear-gradient(135deg,#a855f7,#7e22ce);color:#fff;border:none;width:34px;height:34px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:12px}
      @media(max-width:768px){
        .cmp-launcher{left:10px;bottom:76px;gap:9px}
        .cmp-ava-btn{width:60px;height:60px}
        .cmp-callout{font-size:10.8px;padding:7px 10px;max-width:200px}
        .cmp-panel{left:10px;bottom:72px;width:calc(100vw - 20px);max-height:75vh}
      }
    `;
    document.head.appendChild(style);

    const svgGirl1 = `<svg viewBox="0 0 120 120" width="70" height="70" style="display:none"><defs><radialGradient id="cmpBg1" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#3b0764"/><stop offset="100%" stop-color="#090514"/></radialGradient><linearGradient id="cmpHair1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4c1d95"/><stop offset="55%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#090514"/></linearGradient><linearGradient id="cmpEye1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#581c87"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#f3e8ff"/></linearGradient></defs><circle cx="60" cy="60" r="59" fill="url(#cmpBg1)"/><path d="M22 44 L17 14 L42 29 Z" fill="#18122b" stroke="#c084fc" stroke-width="2.5"/><path d="M24 40 L21 21 L38 30 Z" fill="#a855f7" opacity="0.65"/><path d="M98 44 L103 14 L78 29 Z" fill="#18122b" stroke="#c084fc" stroke-width="2.5"/><path d="M96 40 L99 21 L82 30 Z" fill="#a855f7" opacity="0.65"/><path d="M24 58 C21 25, 40 16, 60 16 C80 16, 99 25, 96 58 L95 94 L25 94 Z" fill="url(#cmpHair1)"/><path d="M24 38 L10 30 L13 44 Z M24 38 L31 28 L33 41 Z" fill="#c084fc"/><circle cx="24" cy="38" r="3.2" fill="#f3e8ff"/><path d="M26 116 C30 90, 90 90, 94 116 Z" fill="#111827" stroke="#a855f7" stroke-width="1.5"/><rect x="52" y="80" width="16" height="14" rx="5" fill="#ffe4d6"/><rect x="49" y="87" width="22" height="4" rx="2" fill="#0f172a"/><circle cx="60" cy="92" r="3" fill="#c084fc"/><path d="M33 54 C33 33, 87 33, 87 54 C87 74, 74 85, 60 85 C46 85, 33 74, 33 54 Z" fill="#ffe8db"/><path d="M31 48 C28 67, 32 82, 39 90 C36 76, 36 64, 37 52 Z" fill="url(#cmpHair1)"/><path d="M89 48 C92 67, 88 82, 81 90 C84 76, 84 64, 83 52 Z" fill="url(#cmpHair1)"/><ellipse cx="46" cy="59" rx="7.2" ry="8.4" fill="#fff"/><ellipse cx="46.5" cy="59.5" rx="5.8" ry="7.2" fill="url(#cmpEye1)"/><circle cx="46.5" cy="60" r="3.2" fill="#1e1b4b"/><circle cx="44" cy="56" r="2.4" fill="#fff"/><path d="M38 56 Q46 48 54 55" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="74" cy="59" rx="7.2" ry="8.4" fill="#fff"/><ellipse cx="73.5" cy="59.5" rx="5.8" ry="7.2" fill="url(#cmpEye1)"/><circle cx="73.5" cy="60" r="3.2" fill="#1e1b4b"/><circle cx="71" cy="56" r="2.4" fill="#fff"/><path d="M66 55 Q74 48 82 56" fill="none" stroke="#1e1b4b" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="38" cy="67" rx="5" ry="2.5" fill="#fda4af" opacity="0.85"/><ellipse cx="82" cy="67" rx="5" ry="2.5" fill="#fda4af" opacity="0.85"/><path d="M54 71 Q60 79 66 71 Z" fill="#f43f5e"/><path d="M31 48 C34 23, 86 23, 89 48 C83 36, 76 44, 71 33 C66 46, 62 36, 60 33 C56 45, 49 35, 45 33 C40 44, 35 37, 31 48 Z" fill="url(#cmpHair1)"/><rect x="21" y="48" width="9" height="19" rx="4.5" fill="#18122b" stroke="#c084fc" stroke-width="1.8"/><rect x="90" y="48" width="9" height="19" rx="4.5" fill="#18122b" stroke="#c084fc" stroke-width="1.8"/><path d="M25 65 Q33 77 50 75" fill="none" stroke="#1f2937" stroke-width="2.3" stroke-linecap="round"/><circle cx="51" cy="75" r="2.6" fill="#c084fc"/></svg>`;

    const launcher = document.createElement('div');
    launcher.id = 'cmpLauncher';
    launcher.className = 'cmp-launcher';
    launcher.innerHTML = `
      <button type="button" class="cmp-ava-btn" aria-label="Call AI Assistant">
        <div class="cmp-ava-ring">
          <img src="ai-girl.png" alt="Chitra AI" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">
          ${svgGirl1}
        </div>
        <span class="cmp-phone-pin"><i class="fa-solid fa-phone"></i></span>
      </button>
      <div class="cmp-callout">
        <span class="cmp-dot"></span>
        <span>আমাকে কল করুন, আমি আপনাকে সব ধরনের সাহায্য করতে পারব 📞</span>
      </div>`;
    launcher.addEventListener('click', () => window.cmpStartCall());

    const panel = document.createElement('div');
    panel.id = 'cmpPanel';
    panel.className = 'cmp-panel';
    panel.innerHTML = `
      <div class="cmp-head">
        <div class="cmp-user">
          <div class="cmp-head-ava">
            <img src="ai-girl.png" alt="Chitra AI" onerror="this.style.display='none';this.nextElementSibling.style.display='block'">
            ${svgGirl1.replace(/width="70" height="70"/, 'width="44" height="44"').replace(/cmpBg1/g, 'cmpBg2').replace(/cmpHair1/g, 'cmpHair2').replace(/cmpEye1/g, 'cmpEye2')}
          </div>
          <div>
            <div class="cmp-title-row"><h4>চিত্রা • AI Support</h4><span class="cmp-timer" id="cmpTimer">00:00</span></div>
            <div class="cmp-status"><span class="cmp-waves"><i></i><i></i><i></i><i></i></span><span id="cmpStatusTxt">কল কানেক্ট হচ্ছে...</span></div>
          </div>
        </div>
        <div class="cmp-ctrl-btns">
          <button type="button" class="cmp-icon-btn" id="cmpSpkBtn" title="স্পিকার চালু/বন্ধ"><i class="fa-solid fa-volume-high"></i></button>
          <button type="button" class="cmp-icon-btn" id="cmpMicBtn" title="মাইক মিউট/আনমিউট"><i class="fa-solid fa-microphone"></i></button>
          <button type="button" class="cmp-hangup" id="cmpHangBtn"><i class="fa-solid fa-phone-slash"></i> কল কাটুন</button>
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
      <form class="cmp-foot" id="cmpFootForm">
        <input type="text" id="cmpInput" placeholder="বাংলা বা Banglish-এ লিখুন অথবা বলুন..." autocomplete="off">
        <button type="submit" class="cmp-send-btn" aria-label="Send"><i class="fa-solid fa-paper-plane"></i></button>
      </form>`;

    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    document.getElementById('cmpSpkBtn').addEventListener('click', () => window.cmpToggleSpeaker());
    document.getElementById('cmpMicBtn').addEventListener('click', () => window.cmpToggleMic());
    document.getElementById('cmpHangBtn').addEventListener('click', () => window.cmpEndCall());
    document.getElementById('cmpFootForm').addEventListener('submit', (e) => window.cmpSendText(e));
    panel.querySelectorAll('.cmp-qpill').forEach(btn => {
      btn.addEventListener('click', () => handleIntent(btn.getAttribute('data-q')));
    });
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

  /* Speech-Recognition Bengali Mishearing & Banglish Synonyms */
  const SYNONYMS = [
    ['হুডি', 'হুদি', 'উডি', 'খুদি', 'hoodie', 'hoody', 'hudi', 'hudie', 'জ্যাকেট', 'জেকেট', 'jacket', 'jaket', 'jkt', 'sweater', 'winter', 'shiter', 'শীত', 'শীতের', 'sweatshirt'],
    ['ঘড়ি', 'ঘড়ি', 'ঘরি', 'গড়ি', 'গড়ি', 'গরি', 'খড়ি', 'watch', 'wach', 'whatch', 'wacth', 'ghori', 'ghory', 'gori', 'ওয়াচ', 'ওয়াচ', 'ওয়াজ', 'ওয়াজ', 'smart watch', 'smartwatch', 'casio', 'rado', 'rolex', 'clock', 'timepiece'],
    ['প্যান্ট', 'পেন্ট', 'প্যান', 'pant', 'pants', 'pents', 'pent', 'গ্যাবার্ডিন', 'gabardine', 'gabardin', 'trouser', 'trowser', 'ট্রাউজার', 'jeans', 'জিন্স', 'joggers', 'jogger', 'cargo', 'পাজামা'],
    ['শার্ট', 'সার্ট', 'shirt', 'shart', 'tshirt', 't-shirt', 't shirt', 'polo', 'টিশার্ট', 'টি শার্ট', 'টি-শার্ট', 'jersey', 'জার্সি', 'genji', 'গেঞ্জি'],
    ['পাঞ্জাবি', 'পাঞ্জাবী', 'panjabi', 'punjabi', 'panjaby', 'কাতুয়া', 'কাতুয়া', 'katua', 'katuwa', 'kurta', 'কুর্তা', 'কটি', 'koti'],
    ['শাড়ি', 'শাড়ী', 'শারি', 'saree', 'sharee', 'shari', 'sari', 'threepiece', 'three piece', '3 piece', 'থ্রি পিস', 'থ্রিপিস', 'kurti', 'কুর্তি', 'borka', 'abaya', 'বোরকা', 'hijab', 'হিজাব', 'orna', 'ওড়না'],
    ['জুতা', 'জুতো', 'জোতা', 'সু', 'সুজ', 'juta', 'jota', 'shoe', 'shoes', 'sho', 'sneaker', 'sneakers', 'sandal', 'স্যান্ডেল', 'loafer', 'slipper'],
    ['ব্যাগ', 'বেগ', 'bag', 'beg', 'backpack', 'ব্যাকপ্যাক', 'wallet', 'moneybag', 'মানিব্যাগ', 'belt', 'বেল্ট'],
    ['ফোন', 'মোবাইল', 'স্মার্টফোন', 'smartphone', 'phone', 'mobile', 'mobail', 'ল্যাপটপ', 'laptop', 'gadget', 'গ্যাজেট', 'gadgets'],
    ['হেডফোন', 'হেড ফোন', 'headphone', 'hedphone', 'hedfon', 'earphone', 'earbuds', 'earbud', 'buds', 'ইয়ারবাডস', 'ইয়ারবাডস', 'এয়ারবাডস', 'airpods', 'airpod', 'neckband', 'speaker', 'স্পিকার', 'bluetooth'],
    ['ফ্যান', 'ফেন', 'fan', 'বাতাস', 'কুলার', 'cooler', 'লাইট', 'lamp', 'light', 'ল্যাম্প', 'torch'],
    ['পানি', 'ফিল্টার', 'purifier', 'purifire', 'water', 'বোতল', 'bottle', 'botol', 'flask', 'dispenser', 'kettle'],
    ['ট্রিমার', 'trimmer', 'trimer', 'nose', 'shaver', 'razor', 'দাঁড়ি'],
    ['বাচ্চা', 'বাচ্চাদের', 'বেবি', 'baby', 'babu', 'baccha', 'bacha', 'bachader', 'kids', 'kid', 'toy', 'toys', 'khelna', 'খেলনা', 'robot', 'talking tom'],
    ['ছেলেদের', 'mens', 'men', 'boys', 'boy', 'gents', 'cheleder', 'ছেলে'],
    ['মেয়েদের', 'মেয়েদের', 'womens', 'women', 'ladies', 'lady', 'meyeder', 'meye', 'jewelry', 'jewellery', 'ring', 'angti', 'আংটি', 'churi', 'চুড়ি', 'চুরি', 'nose pin', 'nosepin', 'earring', 'দুল'],
    ['চার্জার', 'charger', 'charjar', 'battery', 'ব্যাটারি', 'cable', 'powerbank', 'power bank', 'adapter', 'selfie', 'সেলফি'],
    ['ক্রিম', 'cream', 'krim', 'facewash', 'face wash', 'perfume', 'ator', 'আতর', 'beauty', 'soap', 'সাবান', 'lipstick', 'serum', 'makeup', 'চশমা', 'sunglass', 'glass'],
    ['খাবার', 'food', 'foods', 'মধু', 'honey', 'খেজুর', 'dates', 'তেল', 'oil', 'gift', 'গিফট']
  ].map(grp => grp.map(w => normText(w)));

  const STOP_WORDS = new Set([
    'দেখাও','দেখান','দেখো','দেখব','দেখবো','দেখতে','দাও','দিন','দেন','আছে','আসে','কত','কতো','দাম','এই','ওই','এটা','ওটা','সেটা','যেটা','একটা','একটি','একটায়','আরেকটা','কোনো','কোন','ভালো','ভাল','কিছু','নিয়ে','জন্য','চাই','করবো','করব','করো','করুন','বলো','বলেন','করতে','কী','কি','টা','টি','গুলো','গুলা','আমি','আমার','আমাকে','তুমি','তোমার','আপনি','আপনার','আপনাকে','ভাই','ভাইয়া','আপু','সব','নাকি','হবে','হয়','না','হ্যাঁ','কোথায়','কবে','কেন','কিভাবে','কথা','বুঝে','বুঝো','পারো','পারবা','একটু','দয়া','করে','অনেক','নতুন','সুন্দর','পণ্য','প্রোডাক্ট','জিনিস','দোকান','দোকানে',
    'ami','amar','amake','amk','tumi','tomar','tumar','apni','apnar','apnake','akta','ekta','ekti','kono','kon','kichu','kisu','ache','ase','achey','hobe','hoy','korbo','koro','korun','korte','chai','chay','lagbe','dorkar','dekhao','dekhaw','dekha','dekhan','dekhte','dekhbo','dao','daw','din','koto','dam','taka','tk','bhalo','valo','sundor','kom','beshi','ei','oi','eta','oita','seta','gulo','gula','ta','ti','ke','ki','keno','kivabe','kibhabe','kothay','kokhon','kobe','vai','bhai','bhaiya','apu','sob','shob','naki','na','ha','ji','hmm','ar','er','o','niye','jonno','jonyo','sathe','theke','mon','diye','kore','parbo','paro','parba','korba','bolen','bolo','bol','kotha','bujho','bujhe','bujhte','docan','dokane','store','please','plz','pls','r','e','te','ektu','arekta',
    'show','me','need','want','give','find','search','for','the','is','are','can','you','help','all','price','buy','best','nice','good','have','any','bro','sis','hello','hi','under','below','within','in','with','from','about','tell','product','products'
  ].map(w => normText(w)));

  function banglishPhonetic(w) {
    return w.replace(/bh/g,'b').replace(/v/g,'b').replace(/ph/g,'p').replace(/f/g,'p')
      .replace(/sh/g,'s').replace(/ch/g,'c').replace(/kh/g,'k').replace(/gh/g,'g')
      .replace(/th/g,'t').replace(/dh/g,'d').replace(/q/g,'k').replace(/z/g,'j')
      .replace(/oo/g,'u').replace(/ee/g,'i').replace(/(.)\1+/g,'$1');
  }

  function levenshtein(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }

  function expandQueryTokens(text) {
    const clean = normText(text).replace(/[^\u0980-\u09FFa-z0-9\s-]/gi, ' ');
    const rawTokens = clean.split(/\s+/).filter(w => w.length >= 2);
    const tokens = rawTokens.filter(t => !STOP_WORDS.has(t));
    const expanded = new Set(tokens);
    tokens.forEach(t => {
      const tp = banglishPhonetic(t);
      SYNONYMS.forEach(group => {
        const hit = group.some(g => g === t || (t.length >= 3 && (g.includes(t) || t.includes(g))) || (/^[a-z]+$/.test(t) && /^[a-z]+$/.test(g) && t.length >= 4 && levenshtein(tp, banglishPhonetic(g)) <= 1));
        if (hit) group.forEach(g => expanded.add(g));
      });
    });
    return { rawTokens: tokens, expanded: [...expanded] };
  }

  function escapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function tokenMatchesText(haystack, token) {
    if (!token || token.length < 2) return false;
    if (/^[a-z0-9-]+$/i.test(token) && token.length <= 4) {
      return new RegExp(`(?:^|[^a-z0-9])${escapeReg(token)}(?:$|[^a-z0-9])`, 'i').test(haystack);
    }
    return haystack.includes(token);
  }

  function setPanelState(mode, statusText) {
    const p = elPanel();
    if (!p) return;
    p.classList.remove('listening', 'speaking');
    if (mode) p.classList.add(mode);
    if (elStatus()) elStatus().textContent = statusText;
  }

  function appendMsg(role, text, products = []) {
    const box = elBody();
    if (!box) return;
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
        return `
        <div class="cmp-pcard">
          <img src="${img}" alt="${safeEsc(p.name)}" onclick="openDetailsModal('${p.id}')">
          <div class="cmp-pinfo">
            <h5 onclick="openDetailsModal('${p.id}')">${idx + 1}. ${safeEsc(p.name)}</h5>
            <div class="cmp-pprice">
              <b>৳ ${safePrice(p.price)}</b>
              ${p.oldPrice ? `<del>৳ ${safePrice(p.oldPrice)}</del>` : ''}
              ${disc > 0 ? `<span class="cmp-pdisc">-${disc}%</span>` : ''}
            </div>
            <div class="cmp-pbtns">
              <button type="button" class="cmp-bdet" onclick="openDetailsModal('${p.id}')">Details</button>
              <button type="button" class="cmp-bcrt" onclick="addToCart('${p.id}')">+ Cart</button>
              <button type="button" class="cmp-bord" onclick="openOrderModal('${p.id}')">Order</button>
            </div>
          </div>
        </div>`;
      }).join('');
      box.appendChild(wrap);
    }
    box.scrollTop = box.scrollHeight;
  }

  function showTyping() {
    removeTyping();
    const t = document.createElement('div');
    t.id = 'cmpTypingNode';
    t.className = 'cmp-typing';
    t.textContent = '✨ চিত্রা উত্তর তৈরি করছে...';
    elBody()?.appendChild(t);
    if (elBody()) elBody().scrollTop = elBody().scrollHeight;
  }
  function removeTyping() { document.getElementById('cmpTypingNode')?.remove(); }

  function getBestBengaliVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find(v => /bn[-_]?bd/i.test(v.lang)) ||
      voices.find(v => /bn[-_]?in/i.test(v.lang)) ||
      voices.find(v => /^bn/i.test(v.lang)) ||
      voices.find(v => /bengali|bangla|বাংলা/i.test(v.name || '')) ||
      null
    );
  }

  function cleanTextForBanglaSpeech(t) {
    return String(t || '')
      .replace(/[*_`#📞🎙️⌚🧥👖💸🚚📍✨]/g, '')
      .replace(/৳/g, ' টাকা ')
      .replace(/\bDetails\b/gi, 'বিস্তারিত')
      .replace(/\bOrder\b/gi, 'অর্ডার')
      .replace(/\bWatch\b/gi, 'ঘড়ি')
      .replace(/\bHoodie\b/gi, 'হুডি')
      .replace(/\bPant\b/gi, 'প্যান্ট')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitBanglaChunks(text, maxLen = 175) {
    const parts = text.split(/(?<=[।!?.,])\s+/);
    const chunks = [];
    let cur = '';
    for (const p of parts) {
      if ((cur + ' ' + p).trim().length <= maxLen) cur = (cur + ' ' + p).trim();
      else { if (cur) chunks.push(cur); cur = p.slice(0, maxLen); }
    }
    if (cur) chunks.push(cur);
    return chunks.length ? chunks : [text.slice(0, maxLen)];
  }

  function playCloudBanglaTTS(speechText, onDone) {
    if (!AI_WORKER_URL) { onDone(); return; }
    const chunks = splitBanglaChunks(speechText);
    let idx = 0;
    const playNext = () => {
      if (!isCallActive || isSpeakerMuted || idx >= chunks.length) { onDone(); return; }
      const url = `${AI_WORKER_URL}?tts=${encodeURIComponent(chunks[idx])}`;
      idx++;
      cmpAudio.src = url;
      cmpAudio.defaultPlaybackRate = 1.22;
      cmpAudio.playbackRate = 1.22;
      cmpAudio.preservesPitch = true;
      cmpAudio.onplay = () => { cmpAudio.playbackRate = 1.22; };
      cmpAudio.onended = playNext;
      cmpAudio.onerror = playNext;
      cmpAudio.play().catch(onDone);
    };
    playNext();
  }

  function speakReply(text, afterDone) {
    clearTimeout(speakFallbackTimer);
    if (!isCallActive) return;

    const finishSpeaking = () => {
      clearTimeout(speakFallbackTimer);
      isBotSpeaking = false;
      if (!isCallActive) return;
      if (typeof afterDone === 'function') afterDone();
      else startListeningLoop();
    };

    if (isSpeakerMuted) {
      if (typeof afterDone === 'function') setTimeout(finishSpeaking, 700);
      else startListeningLoop();
      return;
    }

    const speechText = cleanTextForBanglaSpeech(text);
    isBotSpeaking = true;
    clearTimeout(speechSilenceTimer);
    try { if (recognition) recognition.abort(); } catch (e) {}
    try { cmpAudio.pause(); } catch (e) {}
    setPanelState('speaking', 'বাংলায় কথা বলছে...');

    const bnVoice = getBestBengaliVoice();
    if (!bnVoice) {
      playCloudBanglaTTS(speechText, finishSpeaking);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(speechText);
      utter.voice = bnVoice;
      utter.lang = bnVoice.lang || 'bn-BD';
      utter.rate = 1.18; // স্বাভাবিক ও দ্রুত গতি
      utter.pitch = 1.1;
      utter.onend = finishSpeaking;
      utter.onerror = () => playCloudBanglaTTS(speechText, finishSpeaking);
      window.speechSynthesis.speak(utter);

      const maxWait = Math.min(11000, Math.max(2000, speechText.length * 85));
      speakFallbackTimer = setTimeout(finishSpeaking, maxWait);
    } catch (e) {
      playCloudBanglaTTS(speechText, finishSpeaking);
    }
  }

  /* Patients Continuous Listening: waits 1.4s after you finish speaking! */
  function startListeningLoop() {
    clearTimeout(restartTimer);
    clearTimeout(speechSilenceTimer);
    if (!isCallActive || isBotSpeaking || isMicMuted) {
      if (isMicMuted && isCallActive) setPanelState('', 'মাইক মিউট করা আছে');
      return;
    }
    if (!SpeechRec) {
      setPanelState('', 'টাইপ করে কথা বলুন');
      return;
    }

    try {
      if (recognition) { try { recognition.abort(); } catch (e) {} }
      recognition = new SpeechRec();
      recognition.lang = 'bn-BD';
      recognition.interimResults = true;
      recognition.continuous = true; // কথা বলার মাঝে কেটে দেবে না!
      recognition.maxAlternatives = 1;

      let committedText = '';
      let latestInterim = '';

      const submitBufferedSpeech = () => {
        clearTimeout(speechSilenceTimer);
        const fullCmd = (committedText + ' ' + latestInterim).trim();
        committedText = '';
        latestInterim = '';
        if (elHeard()) elHeard().style.display = 'none';
        if (fullCmd) {
          try { recognition.abort(); } catch (e) {}
          handleIntent(fullCmd);
        }
      };

      recognition.onstart = () => {
        if (!isCallActive || isBotSpeaking) return;
        setPanelState('listening', 'কল কানেক্টেড • মন দিয়ে শুনছি...');
      };

      recognition.onresult = (event) => {
        if (!isCallActive || isBotSpeaking) return;
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalChunk += t + ' ';
          else interimChunk += t;
        }
        if (finalChunk) committedText = (committedText + ' ' + finalChunk).trim();
        latestInterim = interimChunk.trim();

        const preview = (committedText + ' ' + latestInterim).trim();
        const h = elHeard();
        if (h) {
          h.style.display = preview ? 'block' : 'none';
          h.textContent = preview ? `🎙️ শুনছি: "${preview}"` : '';
        }

        // ইউজার কথা শেষ করে ১.৪ সেকেন্ড চুপ থাকলেই প্রসেস করবে
        clearTimeout(speechSilenceTimer);
        if (preview) {
          speechSilenceTimer = setTimeout(submitBufferedSpeech, 1400);
        }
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
        const leftover = (committedText + ' ' + latestInterim).trim();
        if (leftover && isCallActive && !isBotSpeaking) {
          submitBufferedSpeech();
          return;
        }
        if (elHeard()) elHeard().style.display = 'none';
        if (isCallActive && !isBotSpeaking && !isMicMuted) {
          restartTimer = setTimeout(startListeningLoop, 280);
        }
      };

      recognition.start();
    } catch (err) {
      restartTimer = setTimeout(startListeningLoop, 600);
    }
  }

  async function askGeminiWorker(userText, products) {
    if (!AI_WORKER_URL) return null;
    try {
      const cats = (typeof storeData !== 'undefined' && storeData.categories ? storeData.categories : []).map(c => c.name).join(', ');
      const sample = products.slice(0, 12).map(p => `${p.name} (${p.price} টাকা, ${p.category})`).join('; ');
      const res = await fetch(AI_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, context: `Categories: ${cats}. Sample products: ${sample}` })
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data.reply || /সেট করা নেই|একটু পর আবার চেষ্টা করুন/.test(data.reply)) return null;
      return data.reply;
    } catch (e) { return null; }
  }

  async function handleIntent(rawText) {
    const text = rawText.trim();
    if (!text) return;
    appendMsg('user', text);

    const low = normText(text);
    const s = typeof getSettings === 'function' ? getSettings() : {};
    const products = (typeof storeData !== 'undefined' && Array.isArray(storeData.products)) ? storeData.products : [];

    // 1. End Call
    if (/(bye|goodbye|cut call|disconnect|rakhchi|rakho|rakhsi|কল কাট|রাখছি|রাখো|বাই|বন্ধ কর)/i.test(low)) {
      const msg = 'ধন্যবাদ! ভালো থাকবেন!';
      appendMsg('bot', msg);
      speakReply(msg, () => window.cmpEndCall(true));
      return;
    }

    // 2. Store Quick Intents
    if (/(deliver|delivar|charge|charj|shipping|courier|khoroch|koy din|koydin|koto din|kotodin|kobe pabo|dhakar baire|dhakar vitore|ডেলিভারি|চার্জ|কুরিয়ার|কত দিন|কবে পাব)/i.test(low)) {
      const msg = `ঢাকার ভেতরে চার্জ ${s.dhakaCharge || 70} টাকা এবং বাইরে ${s.outsideCharge || 130} টাকা। ২৪ থেকে ৭২ ঘণ্টায় ডেলিভারি পাবেন।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/(payment|pay\b|bkash|bikash|nagad|nogod|cod|cash on|ogrim|advance|পেমেন্ট|বিকাশ|নগদ|ক্যাশ অন|অগ্রিম)/i.test(low)) {
      const msg = `ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিতে পারবেন, অথবা বিকাশ ও নগদ (${s.bkash || '01999928788'}) নম্বরেও পেমেন্ট করতে পারবেন।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/(return|ferot|exchange|bodol|warranty|garanti|original|naki copy|quality kemon|রিটার্ন|ফেরত|বদল|অরিজিনাল|কোয়ালিটি)/i.test(low)) {
      const msg = `পণ্য হাতে পেয়ে কোনো সমস্যা দেখলে ৩ দিনের মধ্যে জানালে সহজ এক্সচেঞ্জ বা রিটার্ন পাবেন।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/(track|order kothay|parcel kothay|ট্র্যাক|অর্ডার কোথায়)/i.test(low)) {
      if (typeof openTrackSearchModal === 'function') openTrackSearchModal();
      const msg = `অর্ডার ট্র্যাক করার বক্স খুলে দিয়েছি।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/\b(cart|bag)\b|কার্ট/i.test(low) && !/(add|যোগ|rakho|রাখ|dao|দাও|koro|করো)/i.test(low)) {
      if (typeof openDrawer === 'function') openDrawer('cartDrawer');
      const msg = `আপনার শপিং কার্ট খুলে দিয়েছি।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/(wishlist|pochondo|favorite|উইশলিস্ট)/i.test(low)) {
      if (typeof openDrawer === 'function') openDrawer('wishlistDrawer');
      const msg = `আপনার উইশলিস্ট খুলে দিয়েছি।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/(login|sign up|signup|account|profile|লগইন|সাইন আপ|প্রোফাইল|অ্যাকাউন্ট)/i.test(low)) {
      if (typeof openAccountHub === 'function') openAccountHub();
      const msg = `আপনার অ্যাকাউন্ট প্যানেল খুলে দিয়েছি।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    if (/(whatsapp|contact|helpline|jogajog|call korbo|number daw|হোয়াটসঅ্যাপ|যোগাযোগ|হেল্পলাইন)/i.test(low)) {
      const msg = `সাহায্যের জন্য আমাদের হোয়াটসঅ্যাপ নম্বর ${s.whatsapp || '01767068529'}-এ যোগাযোগ করতে পারেন।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    // 3. Follow-ups
    if (lastMatchedProducts.length && /(detail|bistarito|size|spec|bornona|prothom|1st|first|ditiyo|2nd|second|3rd|third|ei tar|etar|eta dekhao|ডিটেইল|বিস্তারিত|সাইজ|বর্ণনা|প্রথম|দ্বিতীয়|তৃতীয়)/i.test(low)) {
      let targetIdx = 0;
      if (/ditiyo|2nd|second|দ্বিতীয়|দুই/i.test(low)) targetIdx = 1;
      else if (/3rd|third|তৃতীয়|তিন/i.test(low)) targetIdx = 2;
      else if (/4th|fourth|চতুর্থ|চার/i.test(low)) targetIdx = 3;
      const p = lastMatchedProducts[targetIdx] || lastMatchedProducts[0];
      if (p) {
        if (typeof openDetailsModal === 'function') openDetailsModal(p.id);
        const sz = typeof extractSizes === 'function' ? extractSizes(p) : [];
        const szTxt = sz.length ? `সাইজ আছে ${sz.join(', ')}।` : '';
        const msg = `${p.name}-এর দাম ${p.price} টাকা। ${szTxt} স্ক্রিনে বিস্তারিত খুলে দিয়েছি।`;
        appendMsg('bot', msg);
        speakReply(msg);
        return;
      }
    }

    if (lastMatchedProducts.length && /(add to cart|cart e|কার্টে যোগ|কার্টে রাখ|কার্টে দাও)/i.test(low)) {
      const p = lastMatchedProducts[0];
      if (typeof addToCart === 'function') addToCart(p.id);
      const msg = `${p.name} কার্টে যোগ করা হয়েছে।`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    // 4. Smart Product Search (Strict Name/Category matching -> NO random unrelated products!)
    const isOrderIntent = /(order korbo|kivabe order|order dite|kinbo|nibo|eta nibo|buy korbo|অর্ডার কর|কীভাবে অর্ডার|কিনব|নিব)/i.test(low);
    const { rawTokens, expanded } = expandQueryTokens(text);
    const productTokensOnly = expanded.filter(t => !['order','kinbo','nibo','buy','kivabe'].includes(t));

    if (isOrderIntent && productTokensOnly.length === 0) {
      if (lastMatchedProducts.length) {
        const p = lastMatchedProducts[0];
        if (typeof openOrderModal === 'function') openOrderModal(p.id);
        const msg = `অর্ডার ফর্ম খুলে দিয়েছি! নাম, নম্বর ও ঠিকানা দিয়ে অর্ডার কনফার্ম করুন।`;
        appendMsg('bot', msg);
        speakReply(msg);
      } else {
        const msg = `পছন্দের পণ্যের অর্ডার বাটনে ক্লিক করে নাম, নম্বর ও ঠিকানা দিলেই অর্ডার হয়ে যাবে! কী অর্ডার করবেন বলুন?`;
        appendMsg('bot', msg);
        speakReply(msg);
      }
      return;
    }

    const maxPriceMatch = low.match(/(\d+)\s*(?:টাকা|taka|tk|বাজেট|মধ্যে|moddhe|kom|niche|below|er)/i) || low.match(/(?:under|below|kom|niche)\s*(\d+)/i);
    const maxBudget = maxPriceMatch ? Number(maxPriceMatch[1]) : null;
    const isCheapest = /(cheapest|low price|sosta|kom dam|sobcheye kom|সবচেয়ে কম|সস্তা|কম দাম)/i.test(low);
    const isHot = /(offer|hot|discount|notun|new|char|হট|নতুন|জনপ্রিয়|সেরা|অফার|ডিসকাউন্ট|ছাড়)/i.test(low);

    let results = [];
    if (maxBudget) {
      results = products.filter(p => Number(p.price) <= maxBudget);
      if (productTokensOnly.length) {
        const narrowed = results.filter(p => {
          const hay = normText(`${p.name || ''} ${p.category || ''}`);
          return productTokensOnly.some(t => tokenMatchesText(hay, t));
        });
        if (narrowed.length) results = narrowed;
      }
      results.sort((a, b) => b.price - a.price);
    } else if (isCheapest && productTokensOnly.length === 0) {
      results = [...products].sort((a, b) => a.price - b.price);
    } else if (productTokensOnly.length) {
      const scored = [];
      for (const p of products) {
        const nameLow = normText(p.name || '');
        const catLow = normText(p.category || '');
        const specLow = normText(`${p.shortSpec || ''} ${p.sku || ''}`);
        let score = 0;
        let nameOrCatHit = false;
        for (const t of productTokensOnly) {
          if (tokenMatchesText(nameLow, t)) { score += 8; nameOrCatHit = true; }
          else if (tokenMatchesText(catLow, t)) { score += 6; nameOrCatHit = true; }
          else if (tokenMatchesText(specLow, t)) { score += 2; }
        }
        if (nameOrCatHit && score >= 5) scored.push({ p, score });
      }
      scored.sort((a, b) => isCheapest ? (a.p.price - b.p.price) : (b.score - a.score));
      results = scored.map(x => x.p);
    } else if (isHot) {
      results = products.filter(p => p.isHot || (p.oldPrice && p.oldPrice > p.price));
      if (!results.length) results = products;
    }

    if (results.length) {
      const top = results.slice(0, 4);
      lastMatchedProducts = top;

      const sInp = document.getElementById('searchInput');
      if (sInp && rawTokens.length && !maxBudget && !isCheapest && !isHot) {
        const bestTerm = productTokensOnly.find(t => normText(top[0].name || '').includes(t) || normText(top[0].category || '').includes(t)) || rawTokens[0];
        sInp.value = bestTerm;
        if (typeof renderProducts === 'function') renderProducts();
        document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
      }

      const first = top[0];
      const msg = `${results.length}টি পণ্য পেয়েছি! প্রথমটির দাম ${first.price} টাকা। নিচের কার্ডে বিস্তারিত দেখুন।`;
      appendMsg('bot', msg, top);
      speakReply(msg);
      return;
    }

    // 5. Real Gemini AI via Cloudflare Worker
    if (AI_WORKER_URL) {
      showTyping();
      setPanelState('speaking', 'AI ভাবছে...');
      const aiReply = await askGeminiWorker(text, products);
      removeTyping();
      if (aiReply) {
        appendMsg('bot', aiReply);
        speakReply(aiReply);
        return;
      }
    }

    if (/(hello|hi\b|hey\b|hlw|salam|assalam|kemon acho|kemon aso|kmn acho|kmn aso|valo acho|bhalo aso|হ্যালো|হাই|সালাম|কেমন আছো|কেমন আছেন)/i.test(low)) {
      const msg = `ওয়ালাইকুম আসসালাম, ভালো আছি! বলুন কী সাহায্য করতে পারি?`;
      appendMsg('bot', msg);
      speakReply(msg);
      return;
    }

    const fallbackMsg = `দুঃখিত, "${text}" বুঝতে পারিনি। কোন পণ্য দেখতে চান (যেমন: ঘড়ি, হুডি, প্যান্ট) আবার বলুন!`;
    appendMsg('bot', fallbackMsg);
    speakReply(fallbackMsg);
  }

  function startCallClock() {
    clearInterval(callClockTimer);
    callSeconds = 0;
    if (elTimer()) elTimer().textContent = '00:00';
    callClockTimer = setInterval(() => {
      callSeconds++;
      const m = String(Math.floor(callSeconds / 60)).padStart(2, '0');
      const s = String(callSeconds % 60).padStart(2, '0');
      if (elTimer()) elTimer().textContent = `${m}:${s}`;
    }, 1000);
  }

  window.cmpStartCall = function() {
    if (isCallActive) return;
    isCallActive = true;
    isMicMuted = false;
    const mb = document.getElementById('cmpMicBtn');
    if (mb) { mb.classList.remove('off'); mb.innerHTML = '<i class="fa-solid fa-microphone"></i>'; }
    if (elLauncher()) elLauncher().style.display = 'none';
    if (elPanel()) elPanel().classList.add('active');
    if (elBody()) elBody().innerHTML = '';
    startCallClock();

    const greet = 'হ্যালো! চিত্র মার্ট বিডিতে স্বাগতম। বলুন, কী দেখতে বা জানতে চান?';
    appendMsg('bot', greet);
    speakReply(greet);
  };

  window.cmpEndCall = function(skipAudio = false) {
    isCallActive = false;
    isBotSpeaking = false;
    clearInterval(callClockTimer);
    clearTimeout(speakFallbackTimer);
    clearTimeout(restartTimer);
    clearTimeout(speechSilenceTimer);
    try { if (recognition) recognition.abort(); } catch (e) {}
    if (!skipAudio && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    if (!skipAudio) { try { cmpAudio.pause(); cmpAudio.currentTime = 0; } catch (e) {} }
    if (elPanel()) elPanel().classList.remove('active', 'listening', 'speaking');
    if (elLauncher()) elLauncher().style.display = 'flex';
  };

  window.cmpToggleMic = function() {
    isMicMuted = !isMicMuted;
    const btn = document.getElementById('cmpMicBtn');
    if (btn) {
      btn.classList.toggle('off', isMicMuted);
      btn.innerHTML = isMicMuted ? '<i class="fa-solid fa-microphone-slash"></i>' : '<i class="fa-solid fa-microphone"></i>';
    }
    if (isMicMuted) {
      clearTimeout(speechSilenceTimer);
      try { if (recognition) recognition.abort(); } catch (e) {}
      setPanelState('', 'মাইক মিউট করা আছে');
    } else if (!isBotSpeaking) {
      startListeningLoop();
    }
  };

  window.cmpToggleSpeaker = function() {
    isSpeakerMuted = !isSpeakerMuted;
    const btn = document.getElementById('cmpSpkBtn');
    if (btn) {
      btn.classList.toggle('off', isSpeakerMuted);
      btn.innerHTML = isSpeakerMuted ? '<i class="fa-solid fa-volume-xmark"></i>' : '<i class="fa-solid fa-volume-high"></i>';
    }
    if (isSpeakerMuted) {
      if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      try { cmpAudio.pause(); cmpAudio.currentTime = 0; } catch (e) {}
      isBotSpeaking = false;
      startListeningLoop();
    }
  };

  window.cmpSendText = function(e) {
    e.preventDefault();
    const inp = document.getElementById('cmpInput');
    if (!inp || !inp.value.trim()) return;
    const txt = inp.value.trim();
    inp.value = '';
    handleIntent(txt);
  };

  if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }

  if (document.body) mountChatbotUI();
  else window.addEventListener('DOMContentLoaded', mountChatbotUI);
})();
