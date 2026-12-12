(function initChitroSmartActionAgent() {
  if (window.__CM_SMART_ACTION_BOT__) return;
  window.__CM_SMART_ACTION_BOT__ = true;

  document.querySelectorAll('#cmAiFloatWidget, #cmAiChatModal, #cmAnimeWidget, #cmAnimeModal, #cmMiniCallBar, #cmShopLauncher, #cmShopAssistCard, #cmSaMiniBar').forEach(el => el.remove());

  const SALAM_GREETING = "আসসালামু আলাইকুম, আমি চিত্রো মার্ট বিডি থেকে চিত্রা বলছি। বলুন, আপনাকে কীভাবে সাহায্য করতে পারি?";

  const OFFICE_SCENE_SVG = `
  <svg viewBox="0 0 340 198" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-label="Chitra Realistic Anime Office Assistant">
    <defs>
      <linearGradient id="ofWall" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f1f5f9"/><stop offset="55%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>
      <linearGradient id="ofSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="55%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient>
      <linearGradient id="ofSunBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.32"/><stop offset="100%" stop-color="#fef9c3" stop-opacity="0"/></linearGradient>
      <linearGradient id="ofGlassSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/><stop offset="50%" stop-color="#ffffff" stop-opacity="0.04"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.2"/></linearGradient>
      <linearGradient id="ofWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient>
      <linearGradient id="ofHairMain" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#2e1d3b"/><stop offset="45%" stop-color="#1a1025"/><stop offset="100%" stop-color="#0b0712"/></linearGradient>
      <linearGradient id="ofHairHi" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#a78bfa" stop-opacity="0"/><stop offset="50%" stop-color="#c4b5fd" stop-opacity="0.35"/><stop offset="100%" stop-color="#a78bfa" stop-opacity="0"/></linearGradient>
      <linearGradient id="ofSkin" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="#fff4ec"/><stop offset="68%" stop-color="#ffe4d1"/><stop offset="100%" stop-color="#f7cbb0"/></linearGradient>
      <linearGradient id="ofSkinShadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d89b7c"/><stop offset="100%" stop-color="#f7cbb0"/></linearGradient>
      <radialGradient id="ofBlush" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fb7185" stop-opacity="0.42"/><stop offset="100%" stop-color="#fb7185" stop-opacity="0"/></radialGradient>
      <linearGradient id="ofIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#064e3b"/><stop offset="50%" stop-color="#059669"/><stop offset="100%" stop-color="#34d399"/></linearGradient>
      <linearGradient id="ofBlazer" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#065f46"/><stop offset="50%" stop-color="#064e3b"/><stop offset="100%" stop-color="#022c22"/></linearGradient>
      <linearGradient id="ofShirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient>
      <linearGradient id="ofChair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
      <linearGradient id="ofDeskTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="40%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
      <linearGradient id="ofLaptopBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
    </defs>
    <rect width="340" height="198" fill="url(#ofWall)"/>
    <rect x="0" y="0" width="340" height="8" fill="#cbd5e1"/>
    <rect x="10" y="10" width="128" height="142" rx="4" fill="#334155"/>
    <rect x="14" y="14" width="120" height="134" rx="2" fill="url(#ofSky)"/>
    <rect x="18" y="88" width="18" height="60" fill="#64748b" opacity="0.55"/>
    <rect x="38" y="66" width="22" height="82" fill="#475569" opacity="0.6"/>
    <rect x="42" y="72" width="4" height="4" fill="#fef08a" opacity="0.7"/>
    <rect x="50" y="72" width="4" height="4" fill="#fef08a" opacity="0.7"/>
    <rect x="63" y="78" width="20" height="70" fill="#64748b" opacity="0.5"/>
    <rect x="86" y="54" width="24" height="94" fill="#334155" opacity="0.55"/>
    <rect x="91" y="62" width="4" height="5" fill="#e0f2fe" opacity="0.8"/>
    <rect x="100" y="62" width="4" height="5" fill="#e0f2fe" opacity="0.8"/>
    <rect x="112" y="82" width="19" height="66" fill="#475569" opacity="0.45"/>
    <circle cx="110" cy="34" r="14" fill="#fef9c3" opacity="0.65"/>
    <rect x="14" y="14" width="120" height="14" fill="#cbd5e1" opacity="0.85"/>
    <line x1="14" y1="19" x2="134" y2="19" stroke="#94a3b8" stroke-width="1"/>
    <line x1="14" y1="24" x2="134" y2="24" stroke="#94a3b8" stroke-width="1"/>
    <line x1="74" y1="14" x2="74" y2="148" stroke="#334155" stroke-width="3"/>
    <line x1="14" y1="84" x2="134" y2="84" stroke="#334155" stroke-width="2.5"/>
    <polygon points="14,14 95,14 45,148 14,148" fill="url(#ofGlassSheen)"/>
    <rect x="232" y="12" width="98" height="140" rx="4" fill="#1e293b"/>
    <rect x="236" y="16" width="90" height="132" rx="2" fill="url(#ofWood)"/>
    <rect x="236" y="52" width="90" height="5" fill="#92400e"/>
    <rect x="238" y="57" width="86" height="2" fill="#fde68a" opacity="0.55"/>
    <rect x="236" y="96" width="90" height="5" fill="#92400e"/>
    <rect x="238" y="101" width="86" height="2" fill="#fde68a" opacity="0.45"/>
    <rect x="242" y="25" width="8" height="27" rx="1" fill="#0ea646"/>
    <rect x="251" y="22" width="9" height="30" rx="1" fill="#f8fafc"/>
    <rect x="261" y="27" width="7" height="25" rx="1" fill="#0284c7"/>
    <rect x="269" y="24" width="8" height="28" rx="1" fill="#f59e0b"/>
    <polygon points="278,52 286,52 292,26 284,26" fill="#e11d48"/>
    <rect x="298" y="25" width="22" height="26" rx="2" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    <rect x="302" y="30" width="14" height="3" fill="#0ea646"/>
    <rect x="302" y="36" width="10" height="2" fill="#64748b"/>
    <rect x="302" y="40" width="12" height="2" fill="#64748b"/>
    <rect x="243" y="66" width="11" height="30" rx="1.5" fill="#0f172a"/>
    <rect x="246" y="72" width="5" height="6" fill="#10b981"/>
    <rect x="256" y="66" width="11" height="30" rx="1.5" fill="#1e293b"/>
    <rect x="259" y="72" width="5" height="6" fill="#f59e0b"/>
    <circle cx="305" cy="84" r="9" fill="#065f46"/>
    <ellipse cx="305" cy="76" rx="10" ry="6" fill="#10b981"/>
    <rect x="148" y="14" width="76" height="28" rx="5" fill="#07131f" stroke="#10b981" stroke-width="1.5"/>
    <text x="186" y="26" text-anchor="middle" font-size="7.5" font-weight="800" fill="#1fd161" font-family="Poppins,Arial,sans-serif">CHITRO MART BD</text>
    <text x="186" y="36" text-anchor="middle" font-size="5.6" font-weight="600" fill="#fde68a" font-family="Poppins,Arial,sans-serif">LIVE AI HELP DESK</text>
    <polygon points="14,14 134,14 235,154 14,154" fill="url(#ofSunBeam)"/>
    <rect x="20" y="128" width="22" height="24" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
    <path d="M31 128 C18 110, 14 98, 24 93 C31 102, 31 116, 31 128 Z" fill="#059669"/>
    <path d="M31 128 C44 108, 49 95, 39 90 C32 100, 31 116, 31 128 Z" fill="#10b981"/>
    <path d="M31 128 C27 98, 31 82, 36 98 Z" fill="#34d399"/>
    <rect x="132" y="42" width="76" height="108" rx="22" fill="url(#ofChair)" stroke="#475569" stroke-width="1.5"/>
    <rect x="148" y="46" width="44" height="18" rx="8" fill="#1e293b"/>
    <path d="M134 56 C122 86, 114 126, 117 156 L223 156 C226 126, 218 86, 206 56 C194 34, 146 34, 134 56 Z" fill="url(#ofHairMain)"/>
    <path d="M124 98 C122 124, 126 142, 130 156" stroke="url(#ofHairHi)" stroke-width="3" fill="none"/>
    <path d="M216 98 C218 124, 214 142, 210 156" stroke="url(#ofHairHi)" stroke-width="3" fill="none"/>
    <path d="M116 156 C120 124, 142 115, 170 115 C198 115, 220 124, 224 156 Z" fill="url(#ofBlazer)"/>
    <polygon points="154,115 170,148 186,115" fill="url(#ofShirt)"/>
    <polygon points="146,115 154,115 168,148 153,138" fill="#042f2e"/>
    <polygon points="194,115 186,115 172,148 187,138" fill="#042f2e"/>
    <circle cx="195" cy="134" r="3.5" fill="#fbbf24" stroke="#ffffff" stroke-width="1"/>
    <path d="M162 96 L162 117 Q170 123 178 117 L178 96 Z" fill="url(#ofSkin)"/>
    <path d="M162 98 Q170 107 178 98 L178 103 Q170 111 162 103 Z" fill="url(#ofSkinShadow)" opacity="0.65"/>
    <path d="M138 66 C132 96, 132 132, 138 156 L149 156 C146 130, 146 98, 148 72 Z" fill="url(#ofHairMain)"/>
    <path d="M202 66 C208 96, 208 132, 202 156 L191 156 C194 130, 194 98, 192 72 Z" fill="url(#ofHairMain)"/>
    <ellipse cx="143" cy="76" rx="4" ry="7" fill="#ffd9be"/>
    <ellipse cx="197" cy="76" rx="4" ry="7" fill="#ffd9be"/>
    <path d="M144 68 C144 45, 196 45, 196 68 C196 86, 185 101, 170 103 C155 101, 144 86, 144 68 Z" fill="url(#ofSkin)"/>
    <ellipse cx="153" cy="84" rx="7" ry="4" fill="url(#ofBlush)"/>
    <ellipse cx="187" cy="84" rx="7" ry="4" fill="url(#ofBlush)"/>
    <path d="M150 64 Q157 61 163 64" fill="none" stroke="#1e1b4b" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M177 64 Q183 61 190 64" fill="none" stroke="#1e1b4b" stroke-width="1.4" stroke-linecap="round"/>
    <g class="cm-go-eyes">
      <path d="M149 74 Q157 67 164 73 Q163 81 157 81 Q150 81 149 74 Z" fill="#ffffff"/>
      <ellipse cx="157" cy="74.5" rx="4.6" ry="5.6" fill="url(#ofIris)"/>
      <circle cx="157" cy="74.8" r="2.3" fill="#0f172a"/>
      <circle cx="155.2" cy="72.4" r="1.5" fill="#ffffff"/>
      <circle cx="159" cy="76.8" r="0.8" fill="#ffffff" opacity="0.85"/>
      <path d="M148 73 Q157 66 165 73" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
      <path d="M176 73 Q183 67 191 74 Q190 81 183 81 Q177 81 176 73 Z" fill="#ffffff"/>
      <ellipse cx="183" cy="74.5" rx="4.6" ry="5.6" fill="url(#ofIris)"/>
      <circle cx="183" cy="74.8" r="2.3" fill="#0f172a"/>
      <circle cx="181.2" cy="72.4" r="1.5" fill="#ffffff"/>
      <circle cx="185" cy="76.8" r="0.8" fill="#ffffff" opacity="0.85"/>
      <path d="M175 73 Q183 66 192 73" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
    </g>
    <path d="M170 79 L169.2 84.5 L171 85" fill="none" stroke="#d89b7c" stroke-width="1.1" stroke-linecap="round"/>
    <path class="cm-go-mouth" d="M165 92.5 Q170 96 175 92.5 Q170 94.2 165 92.5 Z" fill="#f43f5e" stroke="#be123c" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M142 68 C141 42, 199 42, 198 68 C193 57, 187 55, 182 67 C178 55, 173 54, 169 66 C165 54, 159 56, 154 67 C150 56, 145 59, 142 68 Z" fill="url(#ofHairMain)"/>
    <path d="M149 52 Q170 46 191 52" fill="none" stroke="url(#ofHairHi)" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="183" y="54" width="10" height="3" rx="1.5" transform="rotate(-14 188 55)" fill="#10b981" stroke="#ecfdf5" stroke-width="0.6"/>
    <path d="M142 68 C142 35, 198 35, 198 68" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="194" y="69" width="6.5" height="14" rx="3" fill="#0f172a" stroke="#10b981" stroke-width="1"/>
    <path d="M197 82 C195 92, 186 94, 177 93" fill="none" stroke="#334155" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="177" cy="93" r="2" fill="#10b981"/>
    <polygon points="0,152 340,152 340,198 0,198" fill="url(#ofDeskTop)"/>
    <rect x="0" y="152" width="340" height="4" fill="#0ea646"/>
    <ellipse cx="96" cy="181" rx="38" ry="4" fill="#0f172a" opacity="0.22"/>
    <polygon points="68,180 124,180 118,144 62,144" fill="url(#ofLaptopBody)" stroke="#94a3b8" stroke-width="1.2"/>
    <circle cx="93" cy="162" r="4.5" fill="#1fd161" class="cm-go-laptop-glow"/>
    <rect x="58" y="180" width="72" height="4.5" rx="2" fill="#334155"/>
    <rect x="176" y="160" width="90" height="23" rx="5" fill="#07131f" stroke="#10b981" stroke-width="1.5"/>
    <text x="221" y="170.5" text-anchor="middle" font-size="8.2" font-weight="800" fill="#ffffff" font-family="Poppins,Arial,sans-serif">CHITRA</text>
    <text x="221" y="179.5" text-anchor="middle" font-size="5.8" font-weight="700" fill="#1fd161" font-family="Poppins,Arial,sans-serif">AI SHOP EXECUTIVE</text>
    <ellipse cx="290" cy="180" rx="12" ry="3" fill="#0f172a" opacity="0.18"/>
    <rect x="281" y="158" width="18" height="21" rx="3" fill="#065f46"/>
    <path d="M299 163 C305 163, 305 173, 299 173" fill="none" stroke="#065f46" stroke-width="2.2"/>
    <path d="M286 154 Q284 149 287 145" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.65" stroke-linecap="round"/>
    <path d="M293 154 Q295 149 292 145" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.65" stroke-linecap="round"/>
    <rect x="313" y="159" width="14" height="20" rx="2.5" fill="#0f172a" stroke="#64748b" stroke-width="1"/>
    <rect x="315" y="162" width="10" height="14" rx="1" fill="#10b981" opacity="0.28"/>
  </svg>`;

  const MINI_CHITRA_SVG = `
  <svg viewBox="0 0 80 80" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="miniBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ecfdf5"/><stop offset="100%" stop-color="#a7f3d0"/></linearGradient>
      <linearGradient id="miniHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2e1d3b"/><stop offset="100%" stop-color="#0b0712"/></linearGradient>
    </defs>
    <circle cx="40" cy="40" r="40" fill="url(#miniBg)"/>
    <path d="M18 76 C16 46, 22 18, 40 18 C58 18, 64 46, 62 76 Z" fill="url(#miniHair)"/>
    <path d="M20 78 C22 57, 58 57, 60 78 Z" fill="#065f46"/>
    <polygon points="33,59 40,70 47,59" fill="#ffffff"/>
    <path d="M24 34 C22 52, 22 66, 25 76 L29 76 C28 60, 28 45, 29 36 Z" fill="url(#miniHair)"/>
    <path d="M56 34 C58 52, 58 66, 55 76 L51 76 C52 60, 52 45, 51 36 Z" fill="url(#miniHair)"/>
    <ellipse cx="40" cy="39" rx="13.5" ry="15" fill="#ffe4d1"/>
    <ellipse cx="34.5" cy="39.5" rx="2.6" ry="3.2" fill="#059669"/>
    <circle cx="34.5" cy="39.5" r="1.3" fill="#0f172a"/><circle cx="33.7" cy="38.2" r="0.8" fill="#fff"/>
    <ellipse cx="45.5" cy="39.5" rx="2.6" ry="3.2" fill="#059669"/>
    <circle cx="45.5" cy="39.5" r="1.3" fill="#0f172a"/><circle cx="44.7" cy="38.2" r="0.8" fill="#fff"/>
    <path d="M36.5 47 Q40 50 43.5 47" fill="none" stroke="#e11d48" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M26 36 C27 21, 53 21, 54 36 C49 29, 44 29, 41 36 C38 29, 32 29, 26 36 Z" fill="url(#miniHair)"/>
    <path d="M26 37 C26 20, 54 20, 54 37" fill="none" stroke="#1e293b" stroke-width="2.2"/>
    <circle cx="44" cy="48" r="1.4" fill="#10b981"/>
  </svg>`;

  const CSS = `
    .cm-go-launcher {
      position: fixed; bottom: 24px; left: 18px; z-index: 9992;
      display: flex; align-items: center; gap: 11px;
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-go-ava-btn {
      position: relative; width: 78px; height: 78px; border-radius: 50%; padding: 3px;
      background: linear-gradient(135deg, #0ea646, #1fd161, #07131f);
      box-shadow: 0 12px 30px rgba(14, 166, 70, 0.42);
      cursor: pointer; flex-shrink: 0; animation: cmGoBob 3s ease-in-out infinite;
    }
    .cm-go-ava-btn:hover { transform: scale(1.06); }
    @keyframes cmGoBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    .cm-go-ava-inner { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; border: 2px solid #fff; background: #ecfdf5; }
    .cm-go-online {
      position: absolute; top: 3px; right: 3px; width: 15px; height: 15px;
      background: #1fd161; border: 2.5px solid #fff; border-radius: 50%;
    }
    .cm-go-bubble {
      background: #ffffff; color: #07131f; padding: 10px 30px 10px 14px; border-radius: 16px;
      font-size: 12.5px; font-weight: 700; line-height: 1.35; max-width: 248px;
      box-shadow: 0 12px 28px rgba(7, 19, 31, 0.16); border: 1.5px solid #10b981;
      position: relative; cursor: pointer;
    }
    .cm-go-bubble::before {
      content: ''; position: absolute; left: -7px; top: 50%; transform: translateY(-50%);
      border-width: 7px 7px 7px 0; border-style: solid; border-color: transparent #ffffff transparent transparent;
    }
    .cm-go-bclose {
      position: absolute; top: 4px; right: 7px; background: none; border: none;
      color: #94a3b8; font-size: 15px; cursor: pointer; line-height: 1;
    }

    .cm-go-card {
      display: none; position: fixed; bottom: 16px; left: 16px; z-index: 9998;
      width: 340px; max-width: calc(100vw - 24px);
      background: #ffffff; border-radius: 20px; overflow: hidden;
      border: 2px solid #0ea646; box-shadow: 0 24px 55px rgba(7, 19, 31, 0.35);
      font-family: 'Poppins', 'Hind Siliguri', sans-serif;
    }
    .cm-go-card.active { display: block; animation: cmGoUp 0.22s ease; }
    @keyframes cmGoUp { from { opacity: 0; transform: translateY(14px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

    .cm-go-top {
      background: linear-gradient(135deg, #07131f, #064e3b);
      color: #fff; padding: 10px 13px; display: flex; justify-content: space-between; align-items: center; gap: 8px;
    }
    .cm-go-top-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
    .cm-go-mini-pic { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; border: 2px solid #1fd161; flex-shrink: 0; }
    .cm-go-title { font-size: 13.5px; font-weight: 800; color: #fff; line-height: 1.15; }
    .cm-go-sub { font-size: 11px; font-weight: 600; color: #6ee7b7; }
    .cm-go-top-right { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
    .cm-go-timer { background: rgba(16, 185, 129, 0.22); border: 1px solid #10b981; color: #ecfdf5; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 50px; font-variant-numeric: tabular-nums; }
    .cm-go-x { background: none; border: none; color: #cbd5e1; font-size: 20px; cursor: pointer; line-height: 1; padding: 2px; }

    .cm-go-stage { width: 100%; height: 198px; overflow: hidden; background: #e2e8f0; border-bottom: 1px solid #d1fae5; }
    .cm-go-eyes { transform-origin: 170px 74px; animation: cmGoBlink 4.6s infinite; }
    @keyframes cmGoBlink { 0%, 94%, 100% { transform: scaleY(1); } 96.5% { transform: scaleY(0.08); } }
    .cm-go-speaking .cm-go-mouth { transform-origin: 170px 93px; animation: cmGoTalk 0.2s ease-in-out infinite alternate; }
    .cm-go-speaking .cm-go-laptop-glow { animation: cmGoLap 0.6s ease-in-out infinite alternate; }
    @keyframes cmGoTalk { 0% { transform: scaleY(0.75); } 100% { transform: scaleY(2.1); } }
    @keyframes cmGoLap { 0% { opacity: 0.45; } 100% { opacity: 1; } }

    .cm-go-body { padding: 12px; background: #f0fdf4; }
    .cm-go-caption {
      background: #fff; border: 1.5px solid #bbf7d0; border-radius: 13px; padding: 11px 13px;
      font-size: 13px; font-weight: 600; color: #07131f; line-height: 1.48;
      min-height: 62px; max-height: 100px; overflow-y: auto; margin-bottom: 8px;
      box-shadow: 0 3px 10px rgba(14, 166, 70, 0.06);
    }
    .cm-go-live-bar {
      font-size: 11.5px; color: #065f46; font-weight: 700; margin-bottom: 8px;
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
    }

    .cm-audio-wave {
      display: inline-flex; align-items: center; gap: 3.5px; height: 16px; padding: 0 4px;
    }
    .cm-wave-bar {
      width: 3px; height: 4px; border-radius: 4px; background: #10b981;
      transition: height 0.08s ease, background 0.15s ease;
    }
    .cm-wave-active .cm-wave-bar {
      background: linear-gradient(180deg, #1fd161, #0ea646);
      box-shadow: 0 0 8px rgba(31, 209, 97, 0.5);
    }

    .cm-go-btns { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 8px; }
    .cm-go-btn-talk {
      background: linear-gradient(135deg, #0ea646, #059669); color: #fff; border: none; border-radius: 10px;
      padding: 9px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
      box-shadow: 0 5px 14px rgba(14, 166, 70, 0.28);
    }
    .cm-go-btn-talk.listening { background: linear-gradient(135deg, #ef4444, #dc2626); animation: cmGoPulse 1.1s infinite; }
    .cm-go-btn-talk.thinking { background: #07131f; color: #6ee7b7; }
    @keyframes cmGoPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.38); } 50% { box-shadow: 0 0 0 7px rgba(239,68,68,0); } }
    .cm-go-btn-end {
      background: #fff; color: #dc2626; border: 1.5px solid #fecaca; border-radius: 10px;
      padding: 9px 10px; font-size: 12.5px; font-weight: 700; cursor: pointer;
      display: flex; align-items: center; justify-content: center; gap: 6px;
    }
    .cm-go-btn-end:hover { background: #fee2e2; }

    .cm-go-foot-note {
      display: flex; justify-content: space-between; align-items: center; margin-top: 8px;
      font-size: 10.5px; color: #475569;
    }
    .cm-go-type-link { background: none; border: none; color: #059669; font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: underline; }
    .cm-go-type-row { display: none; gap: 6px; margin-top: 8px; }
    .cm-go-type-row.show { display: flex; }
    .cm-go-type-row input { flex: 1; padding: 7px 10px; border: 1px solid #86efac; border-radius: 8px; font-size: 12px; background: #fff; outline: none; }
    .cm-go-type-row button { background: #0ea646; color: #fff; border: none; padding: 0 12px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 12px; }

    .cm-ai-main-banner {
      display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;
      background: linear-gradient(135deg, #ecfdf5, #f0fdf4); border: 1.5px solid #10b981; border-radius: 12px; padding: 10px 14px;
      margin-bottom: 14px; font-size: 13px; color: #064e3b;
    }
    .cm-ai-clear-btn {
      background: #0ea646; color: #fff; border: none; padding: 6px 14px;
      border-radius: 50px; font-size: 12px; font-weight: 700; cursor: pointer;
    }

    .cm-go-minibar {
      display: none; position: fixed; bottom: 76px; left: 10px; z-index: 9999;
      background: linear-gradient(135deg, #07131f, #064e3b); color: #fff; padding: 7px 12px; border-radius: 50px;
      align-items: center; gap: 8px; border: 2px solid #1fd161; box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    }
    .cm-go-minibar.active { display: flex; }

    .cm-ai-click-glow {
      outline: 3px solid #10b981 !important;
      box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.45) !important;
      transform: scale(1.02) !important;
      transition: all 0.15s ease !important;
    }

    @media (max-width: 768px) {
      .cm-go-launcher { bottom: 78px; left: 12px; gap: 8px; }
      .cm-go-ava-btn { width: 66px; height: 66px; }
      .cm-go-bubble { max-width: calc(100vw - 108px); font-size: 11.5px; }
      .cm-go-card { left: 10px; bottom: 72px; width: calc(100vw - 20px); max-width: 340px; }
      .cm-go-stage { height: 170px; }
    }
  `;

  const escSafe = s => String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
  const BN_DIGITS = { "০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9" };
  const toEnDigits = s => String(s || "").replace(/[০-৯]/g, d => BN_DIGITS[d]);

  const SYN_GROUPS = [
    ["watch", "ঘড়ি", "ঘড়ি", "ghori", "gori", "watches", "smartwatch", "স্মার্টওয়াচ", "casio", "olevs", "clock"],
    ["butterfly", "বাটারফ্লাই", "batarflai", "প্রজাপতি"],
    ["tasbeeh", "তসবিহ", "তাসবিহ", "তাসবি", "tasbih", "counter"],
    ["ultra", "আল্ট্রা", "t800", "৮০০"],
    ["hoodie", "হুডি", "jacket", "জ্যাকেট", "শীতের", "winter", "sweater"],
    ["pant", "প্যান্ট", "pants", "জিন্স", "jeans", "ট্রাউজার", "gabardine"],
    ["shirt", "শার্ট", "টিশার্ট", "t-shirt", "polo", "পোলো", "panjabi", "পাঞ্জাবি"],
    ["mask", "মাস্ক", "face mask", "মুখোশ"],
    ["router", "রাউটার", "wifi", "ওয়াইফাই", "ওয়াইফাই"],
    ["cooler", "কুলার", "রেডিয়েটর", "cx02"],
    ["warmer", "ওয়ার্মার", "গরম", "হাত গরম", "hand warmer"],
    ["earbuds", "ইয়ারবাড", "headphone", "হেডফোন", "tws", "bluetooth", "ব্লুটুথ", "airpods", "audio"],
    ["ring", "আংটি", "নাকফুল", "chain", "চেইন", "necklace", "bracelet"]
  ];

  const chitraAudio = new Audio();
  chitraAudio.preload = "auto";

  let isCallActive = false, isRinging = false, isSpeaking = false, isListening = false, isThinking = false;
  let callSec = 0, callTimerId = null, loadWatchdog = null, speakWatchdog = null;
  let listenScheduleTimer = null, waveAnimTimer = null;
  let ringTimers = [], ringAudioCtx = null, activeRingOscs = [];

  let recInstance = null, speechSilenceTimer = null;
  let accumulatedSessionText = "", currentInterimText = "", activeAltTexts = [];

  let chatHistory = [], lastShownProducts = [], lastActiveProductId = "", aiMainFilter = null;
  let lastBotSpokenText = "";
  let liveElementRefs = [], liveInputRefs = [];

  function getProductsSafe() {
    if (typeof storeData !== "undefined" && Array.isArray(storeData.products)) return storeData.products;
    if (typeof window.storeData !== "undefined" && Array.isArray(window.storeData.products)) return window.storeData.products;
    return [];
  }

  function getCategoriesSafe() {
    if (typeof storeData !== "undefined" && Array.isArray(storeData.categories)) return storeData.categories;
    if (typeof window.storeData !== "undefined" && Array.isArray(window.storeData.categories)) return window.storeData.categories;
    return [];
  }

  function hookMainStoreRenderer() {
    if (window.__CM_AI_RENDER_HOOKED__ || typeof window.renderProducts !== "function") return;
    window.__CM_AI_RENDER_HOOKED__ = true;

    if (!window.__CM_ORIG_RESET__ && typeof window.resetFilter === "function") {
      window.__CM_ORIG_RESET__ = window.resetFilter;
    }

    const origRender = window.renderProducts;
    window.renderProducts = function() {
      const sd = (typeof storeData !== "undefined") ? storeData : window.storeData;
      if (aiMainFilter && Array.isArray(aiMainFilter.ids) && aiMainFilter.ids.length > 0 && sd) {
        const allBackup = sd.products;
        const map = new Map(allBackup.map(p => [String(p.id), p]));
        const filtered = aiMainFilter.ids.map(id => map.get(String(id))).filter(Boolean);
        sd.products = filtered;
        try { origRender(); } finally { sd.products = allBackup; }
        renderAiMainBanner(aiMainFilter.label, filtered.length);
        return;
      }
      removeAiMainBanner();
      return origRender();
    };

    ["filterByCategory", "resetFilter", "handleSearchInput"].forEach(fn => {
      const orig = window[fn];
      if (typeof orig === "function") {
        window[fn] = function() {
          aiMainFilter = null;
          removeAiMainBanner();
          return orig.apply(this, arguments);
        };
      }
    });
  }

  function renderAiMainBanner(label, count) {
    const titleEl = document.getElementById("productSectionTitle");
    if (titleEl) titleEl.textContent = `✨ চিত্রা দেখিয়েছে: "${label}" (${count}টি)`;
    const sec = document.getElementById("products-section"), grid = document.getElementById("productContainer");
    if (!sec || !grid) return;
    let b = document.getElementById("cmAiMainBanner");
    if (!b) { b = document.createElement("div"); b.id = "cmAiMainBanner"; b.className = "cm-ai-main-banner"; sec.insertBefore(b, grid); }
    b.innerHTML = `<div><b>🛍️ চিত্রা AI রেজাল্ট:</b> "${escSafe(label)}" — <b>${count}টি</b> পণ্য মেইন পেজে দেখানো হচ্ছে</div><button type="button" class="cm-ai-clear-btn" onclick="resetFilter()">✕ সব প্রোডাক্ট দেখুন</button>`;
  }

  function removeAiMainBanner() { document.getElementById("cmAiMainBanner")?.remove(); }

  function normalizeSortMode(s) {
    const v = String(s || "").toLowerCase();
    if (v === "low" || v === "price_asc") return "low";
    if (v === "high" || v === "price_desc") return "high";
    if (v === "newest") return "newest";
    return "";
  }

  /* ==================== সাইটের আসল সার্চ বক্সে সার্চ করার ফাংশন ==================== */
  function triggerNativeSiteSearch(keyword) {
    const kw = String(keyword || "").trim();
    if (!kw) return false;
    const searchInp = document.querySelector("#searchInput, input[placeholder*='খুঁজছেন'], input[type='search']");
    if (!searchInp) return false;

    try {
      if (typeof window.__CM_ORIG_RESET__ === "function") {
        try { window.__CM_ORIG_RESET__(); } catch {}
      }
      aiMainFilter = null;
      removeAiMainBanner();
      searchInp.focus();
      searchInp.value = kw;
      searchInp.dispatchEvent(new Event("input", { bubbles: true }));
      searchInp.dispatchEvent(new Event("change", { bubbles: true }));
      if (typeof window.handleSearchInput === "function") {
        window.handleSearchInput();
      }
      const searchBtn = searchInp.closest("form, div")?.querySelector("button[type='submit'], button");
      if (searchBtn) {
        try { searchBtn.click(); } catch {}
      }
      document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    } catch {
      return false;
    }
  }

  function showResultsOnMainPage(ids, label, sortMode = "", fallbackKeyword = "") {
    if ((!ids || !ids.length) && fallbackKeyword) {
      triggerNativeSiteSearch(fallbackKeyword);
      return;
    }
    if (!ids || !ids.length) return;

    hookMainStoreRenderer();
    if (typeof window.__CM_ORIG_RESET__ === "function") {
      try { window.__CM_ORIG_RESET__(); } catch {}
    }
    const searchEl = document.querySelector("#searchInput, input[placeholder*='খুঁজছেন']");
    if (searchEl) searchEl.value = "";

    aiMainFilter = { ids: ids.map(String), label };
    const normSort = normalizeSortMode(sortMode);
    const sortEl = document.getElementById("sortSelect");
    if (sortEl && normSort) sortEl.value = normSort;
    if (typeof window.renderProducts === "function") window.renderProducts();

    // যদি কোনো কারণে মূল গ্রিড খালি থাকে, সাইটের নিজস্ব সার্চ বক্স দিয়ে দেখাবে!
    setTimeout(() => {
      const grid = document.getElementById("productContainer");
      const hasCards = grid && grid.querySelectorAll(".product-card, .card, [onclick*='openDetailsModal']").length > 0;
      if (!hasCards && fallbackKeyword) {
        triggerNativeSiteSearch(fallbackKeyword);
      }
    }, 60);

    document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ==================== ৩ বার ফোনের রিং টোন ==================== */
  function stopRings() {
    isRinging = false;
    ringTimers.forEach(id => clearTimeout(id));
    ringTimers = [];
    activeRingOscs.forEach(o => { try { o.stop(); o.disconnect(); } catch {} });
    activeRingOscs = [];
    if (ringAudioCtx) {
      try { ringAudioCtx.close(); } catch {}
      ringAudioCtx = null;
    }
  }

  function playOneRingPulse(ctx, startOffsetSec, durationSec = 0.34) {
    try {
      const now = ctx.currentTime + startOffsetSec;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "sine";
      osc2.type = "sine";
      osc1.frequency.setValueAtTime(440, now);
      osc2.frequency.setValueAtTime(480, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
      gain.gain.setValueAtTime(0.14, now + durationSec - 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + durationSec + 0.02);
      osc2.stop(now + durationSec + 0.02);
      activeRingOscs.push(osc1, osc2);
    } catch {}
  }

  function startThreeRingsThenAnswer(onAnswered) {
    stopRings();
    isRinging = true;
    setUiState("ringing");
    setCaption("📞 চিত্রার ফোনে রিং হচ্ছে (১/৩)...");

    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ringAudioCtx = new AC();
        if (ringAudioCtx.state === "suspended") ringAudioCtx.resume();
        playOneRingPulse(ringAudioCtx, 0.04, 0.34);
        playOneRingPulse(ringAudioCtx, 0.58, 0.34);
        playOneRingPulse(ringAudioCtx, 1.12, 0.34);
      }
    } catch {}

    ringTimers.push(setTimeout(() => {
      if (isCallActive && isRinging) setCaption("📞 চিত্রার ফোনে রিং হচ্ছে (২/৩)...");
    }, 560));

    ringTimers.push(setTimeout(() => {
      if (isCallActive && isRinging) setCaption("📞 চিত্রার ফোনে রিং হচ্ছে (৩/৩)...");
    }, 1100));

    ringTimers.push(setTimeout(() => {
      if (!isCallActive) return;
      stopRings();
      onAnswered();
    }, 1580));
  }

  /* ==================== লাইভ ভয়েস তরঙ্গ ==================== */
  function startWaveVisualizer() {
    clearInterval(waveAnimTimer);
    const container = document.getElementById("cmAudioWave");
    if (!container) return;
    container.classList.add("cm-wave-active");
    const bars = container.querySelectorAll(".cm-wave-bar");
    waveAnimTimer = setInterval(() => {
      if (!isCallActive || (!isListening && !isSpeaking)) {
        bars.forEach(b => b.style.height = "4px");
        container.classList.remove("cm-wave-active");
        clearInterval(waveAnimTimer);
        return;
      }
      bars.forEach(b => {
        b.style.height = `${Math.floor(Math.random() * 12) + 4}px`;
      });
    }, 85);
  }

  function stopWaveVisualizer() {
    clearInterval(waveAnimTimer);
    const container = document.getElementById("cmAudioWave");
    if (!container) return;
    container.classList.remove("cm-wave-active");
    container.querySelectorAll(".cm-wave-bar").forEach(b => b.style.height = "4px");
  }

  function isVisibleDom(el) {
    if (!el || el.closest("#cmShopLauncher, #cmShopAssistCard, #cmSaMiniBar")) return false;
    const st = getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 6 && r.height >= 6;
  }

  /* ==================== ১০০% রিয়েল মাউস প্রেস সিমুলেটর ==================== */
  function triggerRealUserClick(el) {
    if (!el) return false;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("cm-ai-click-glow");
      setTimeout(() => { try { el.classList.remove("cm-ai-click-glow"); } catch {} }, 450);

      const opts = { bubbles: true, cancelable: true, view: window };
      try { el.focus(); } catch {}
      el.dispatchEvent(new PointerEvent("pointerdown", opts));
      el.dispatchEvent(new MouseEvent("mousedown", opts));
      el.dispatchEvent(new PointerEvent("pointerup", opts));
      el.dispatchEvent(new MouseEvent("mouseup", opts));
      el.dispatchEvent(new MouseEvent("click", opts));
      if (typeof el.onclick === "function") el.onclick();

      if (window.innerWidth <= 768 && (el.closest(".product-card") || /order|details|chat|login|cart|wish/i.test(el.innerText || ""))) {
        minimizeShopCard();
      }
      return true;
    } catch {
      try { el.click(); return true; } catch { return false; }
    }
  }

  /* ==================== নাম ধরে যেকোনো বাটনে সরাসরি ক্লিক ==================== */
  function clickNamedButtonDirectly(spokenText) {
    const norm = toEnDigits(spokenText).toLowerCase().trim();
    if (!norm) return false;

    if (/লাইভ|চ্যাট|চেট|live\s*chat|chat/i.test(norm)) {
      const chatBtn = document.querySelector("#liveChatBtn, .live-chat-btn, .chat-widget-btn, [id*='liveChat'], [id*='chatBtn'], [class*='live-chat']");
      if (chatBtn && isVisibleDom(chatBtn)) return triggerRealUserClick(chatBtn);
      if (typeof window.Tawk_API !== "undefined" && typeof window.Tawk_API.maximize === "function") {
        window.Tawk_API.maximize();
        return true;
      }
    }
    if (/অর্ডার\s*নাও|ordar\s*nao|order\s*now|buy\s*now/i.test(norm)) {
      const activeModal = document.querySelector(".modal.active, .drawer.active");
      if (activeModal) {
        const orderBtn = activeModal.querySelector("button.btn-order, .order-now-btn, button[class*='order'], a[class*='order']");
        if (orderBtn && isVisibleDom(orderBtn)) return triggerRealUserClick(orderBtn);
      }
    }
    if (/অ্যাড\s*টু\s*কার্ট|কার্টে\s*যোগ|add\s*to\s*cart/i.test(norm)) {
      const activeModal = document.querySelector(".modal.active");
      if (activeModal) {
        const addBtn = activeModal.querySelector("button[class*='cart'], .add-cart-btn");
        if (addBtn && isVisibleDom(addBtn)) return triggerRealUserClick(addBtn);
      }
    }
    if (/কার্ট|cart|ব্যাগ/i.test(norm)) {
      const cartBtn = document.querySelector("#cartBtn, .cart-icon, [id*='cartBtn'], [class*='cart']");
      if (cartBtn && isVisibleDom(cartBtn)) return triggerRealUserClick(cartBtn);
      if (typeof openDrawer === "function") { openDrawer("cartDrawer"); return true; }
    }
    if (/উইশলিস্ট|wishlist|পছন্দ/i.test(norm)) {
      const wishBtn = document.querySelector("#wishlistBtn, [id*='wish'], [class*='wishlist']");
      if (wishBtn && isVisibleDom(wishBtn)) return triggerRealUserClick(wishBtn);
      if (typeof openDrawer === "function") { openDrawer("wishlistDrawer"); return true; }
    }
    if (/হোয়াটসঅ্যাপ|whatsapp|ওয়াটসঅ্যাপ/i.test(norm)) {
      const waBtn = document.querySelector("#floatWaBtn, #waHelpHeaderBtn, [href*='wa.me']");
      if (waBtn && isVisibleDom(waBtn)) return triggerRealUserClick(waBtn);
    }
    if (/ভিউ\s*অল|সব\s*দেখুন|view\s*all/i.test(norm)) {
      const va = Array.from(document.querySelectorAll("button, a")).find(el => isVisibleDom(el) && /view\s*all/i.test(el.textContent || ""));
      if (va) return triggerRealUserClick(va);
    }
    if (/ভিউ\s*গ্যাজেট|view\s*gadget/i.test(norm)) {
      const vg = Array.from(document.querySelectorAll("button, a")).find(el => isVisibleDom(el) && /view\s*gadget/i.test(el.textContent || ""));
      if (vg) return triggerRealUserClick(vg);
    }
    if (/শপ\s*নাও|shop\s*now/i.test(norm)) {
      const sn = Array.from(document.querySelectorAll("button, a")).find(el => isVisibleDom(el) && /shop\s*now/i.test(el.textContent || ""));
      if (sn) return triggerRealUserClick(sn);
    }
    if (/বন্ধ|ক্লোজ|সরাও|close|hide/i.test(norm)) {
      if (typeof closeAllOverlays === "function") { closeAllOverlays(); return true; }
    }

    const allBtns = document.querySelectorAll("button, a, [role='button'], input[type='submit']");
    const cleanQuery = norm.replace(/বাটন|বাটনে|চাপ|টিপ|দাও|দিন|ক্লিক|করো|করুন|যাও|এ|তে/g, " ").replace(/\s+/g, " ").trim();
    if (cleanQuery.length >= 2) {
      for (const b of allBtns) {
        if (!isVisibleDom(b)) continue;
        const bText = (b.innerText || b.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
        if (bText && (cleanQuery.includes(bText) || bText.includes(cleanQuery))) {
          return triggerRealUserClick(b);
        }
      }
    }
    return false;
  }

  /* ==================== বাংলা + বাংলিশ সার্চ শব্দ উদ্ধার ==================== */
  function extractEnglishSearchTerm(queryText) {
    const norm = toEnDigits(queryText).toLowerCase();
    for (const group of SYN_GROUPS) {
      if (group.some(alias => norm.includes(alias))) {
        return group[0]; // প্রধান ইংরেজি সার্চ শব্দ (যেমন "watch", "hoodie", "tasbeeh", "butterfly")
      }
    }
    const stop = new Set(["আমাকে","কিছু","একটা","একটি","কয়েকটা","দেখাও","দেখাবেন","দাও","দিবেন","আছে","নাকি","কত","দাম","ভালো","প্লিজ","ভাই","আপু","চিত্রা","চাই","কিনবো","অর্ডার","করবো","বিস্তারিত","ডিটেইলস","বলো","সম্পর্কে","এর","মধ্যে","নিচে","টাকা","টাকার","সব","প্রোডাক্ট","পণ্য","amak","amake","kicu","kisu","dekhaw","dekhao","valo","akta","ekta","chai"]);
    const tokens = norm.split(/[\s,।?!.:-]+/).filter(t => t.length >= 2 && !stop.has(t));
    return tokens[0] || "";
  }

  function expandQueryTokens(queryText) {
    const norm = toEnDigits(queryText).toLowerCase().trim();
    const stop = new Set(["আমাকে","কিছু","একটা","একটি","কয়েকটা","দেখাও","দেখাবেন","দাও","দিবেন","আছে","নাকি","কত","দাম","ভালো","প্লিজ","ভাই","আপু","চিত্রা","চাই","কিনবো","অর্ডার","করবো","বিস্তারিত","ডিটেইলস","বলো","সম্পর্কে","এর","মধ্যে","নিচে","টাকা","টাকার","সব","প্রোডাক্ট","পণ্য","বাটন","চাপ","টিপ","ক্লিক","amak","amake","kicu","kisu","dekhaw","dekhao","valo","akta","ekta","chai","details","order","now"]);
    const rawTokens = norm.split(/[\s,।?!.:-]+/).filter(t => t.length >= 2 && !stop.has(t));
    const expanded = new Set(rawTokens);

    for (const group of SYN_GROUPS) {
      if (group.some(alias => norm.includes(alias))) {
        group.forEach(a => expanded.add(a));
      }
    }
    return { norm, rawTokens, expanded: Array.from(expanded) };
  }

  function findAccurateProductsInstant(queryText) {
    const prods = getProductsSafe();
    if (!prods.length) return [];

    const { norm, rawTokens, expanded } = expandQueryTokens(queryText);
    if (!expanded.length) return [];

    const scored = [];
    for (const p of prods) {
      const pName = String(p.name || "").toLowerCase();
      const pCat = String(p.category || "").toLowerCase();
      const pDesc = String(p.description || "").toLowerCase();
      const pSku = String(p.sku || "").toLowerCase();
      let score = 0;

      if (pName.includes(norm) && norm.length >= 3) score += 140;

      for (const tok of rawTokens) {
        if (pName.includes(tok)) score += 45;
        else if (pSku === tok) score += 80;
        else if (pCat.includes(tok)) score += 25;
        else if (pDesc.includes(tok)) score += 15;
      }

      for (const group of SYN_GROUPS) {
        const queryHas = group.some(a => norm.includes(a));
        const prodHas = group.some(a => pName.includes(a) || pCat.includes(a));
        if (queryHas && prodHas) score += 45;
        if (queryHas && !prodHas) score -= 20;
      }

      if (score >= 25) scored.push({ p, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.map(x => x.p);
  }

  function verifyProductMatchesQuery(prod, queryText) {
    if (!prod) return false;
    const { rawTokens } = expandQueryTokens(queryText);
    if (!rawTokens.length) return true;

    const hay = `${prod.name || ""} ${prod.category || ""} ${prod.description || ""} ${prod.sku || ""}`.toLowerCase();
    // যদি ইউজার নির্দিষ্ট কোনো নাম (যেমন butterfly / বাটারফ্লাই) বলে থাকে আর প্রোডাক্টে না থাকে, মিথ্যা খুলবে না
    for (const tok of rawTokens) {
      if (hay.includes(tok)) return true;
      for (const group of SYN_GROUPS) {
        if (group.includes(tok) && group.some(alias => hay.includes(alias))) return true;
      }
    }
    return false;
  }

  /* ==================== ভয়েস চেকআউট (অটো-ফর্ম ফিলাপ) ==================== */
  function autoFillVoiceCheckout(queryText) {
    const raw = toEnDigits(queryText);
    const extracted = { name: "", phone: "", district: "" };

    const phoneMatch = raw.match(/\b(01[3-9]\d{8})\b/);
    if (phoneMatch) extracted.phone = phoneMatch[1];

    const nameMatch = raw.match(/নাম\s*[:ঃ]?\s*([a-zA-Z\u0980-\u09FF]+(?:\s+[a-zA-Z\u0980-\u09FF]+)?)/i);
    if (nameMatch) {
      const nm = nameMatch[1].trim();
      if (!/ফোন|ঠিকানা|অর্ডার|টাকা|ডেলিভারি/i.test(nm)) extracted.name = nm;
    }

    if (typeof matchDistrictKey === "function") {
      const distMatch = raw.match(/(?:জেলা|থাকা)\s*[:ঃ]?\s*([a-zA-Z\u0980-\u09FF]+)/i);
      if (distMatch) extracted.district = matchDistrictKey(distMatch[1]);
    }

    if (extracted.name || extracted.phone || extracted.district) {
      setTimeout(() => {
        const nameInput = document.querySelector("#directName, input[name='name'], input[placeholder*='নাম'], #customerName");
        if (nameInput && extracted.name) {
          nameInput.value = extracted.name;
          nameInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
        const phoneInput = document.querySelector("#directPhone, input[name='phone'], input[placeholder*='ফোন'], input[placeholder*='মোবাইল'], #customerPhone");
        if (phoneInput && extracted.phone) {
          phoneInput.value = extracted.phone;
          phoneInput.dispatchEvent(new Event("input", { bubbles: true }));
        }
        if (extracted.district) {
          const distSelect = document.getElementById("directDist");
          if (distSelect) {
            distSelect.value = extracted.district;
            if (typeof onGeoDistChange === "function") onGeoDistChange("direct");
          }
        }
      }, 260);
    }

    return extracted;
  }

  /* ==================== লাইভ সাইট স্ক্যানার (স্মার্ট ক্যাটালগ অগ্রাধিকারসহ) ==================== */
  function inferButtonLabel(el) {
    const rawTxt = (el.innerText || el.textContent || el.value || el.getAttribute("aria-label") || el.getAttribute("title") || "")
      .replace(/\s+/g, " ")
      .trim();
    if (rawTxt && rawTxt.length <= 45) return rawTxt;

    const html = (el.innerHTML || "").toLowerCase();
    const cls = (el.className || "").toString().toLowerCase();
    const id = (el.id || "").toLowerCase();
    if (html.includes("fa-heart") || cls.includes("wish") || id.includes("wish")) return "Wishlist Heart";
    if (html.includes("fa-arrow-up") || cls.includes("top") || id.includes("top")) return "Scroll Top ↑";
    if (html.includes("fa-shopping-cart") || html.includes("fa-bag") || id.includes("cart")) return "Cart";
    if (html.includes("fa-whatsapp") || id.includes("wa")) return "WhatsApp";
    if (html.includes("fa-comment") || cls.includes("chat") || id.includes("chat")) return "Live Chat";
    if (html.includes("fa-user") || id.includes("user") || id.includes("auth")) return "Account/Login";
    if (html.includes("fa-search") || id.includes("search")) return "Search";
    if (html.includes("fa-times") || html.includes("fa-xmark") || cls.includes("close")) return "Close ×";
    return rawTxt.slice(0, 35) || "Button";
  }

  function inferElementContext(el, cardCounterMap) {
    const card = el.closest(".product-card, .card, [data-product-id], [data-id]");
    if (card) {
      const num = cardCounterMap.get(card);
      const title = (card.querySelector("h1, h2, h3, h4, .product-title, .card-title, .product-name")?.textContent || "")
        .replace(/\s+/g, " ").trim().slice(0, 32);
      return num ? `#${num} ${title}` : title;
    }
    const banner = el.closest("[class*='banner'], [class*='promo'], [class*='hero'], section, .modal, .drawer");
    if (banner) {
      const heading = (banner.querySelector("h1, h2, h3, h4, .modal-title, .section-title")?.textContent || "")
        .replace(/\s+/g, " ").trim().slice(0, 32);
      return heading;
    }
    return "";
  }

  function scanSiteContext(query) {
    liveElementRefs = [];
    liveInputRefs = [];

    const openModals = [];
    document.querySelectorAll(".modal.active, .drawer.active, [class*='modal'].active, [class*='drawer'].active, [role='dialog']").forEach(m => {
      if (!isVisibleDom(m)) return;
      const t = (m.querySelector("h1, h2, h3, h4, .modal-title, .details-title")?.textContent || m.id || "Popup")
        .replace(/\s+/g, " ").trim().slice(0, 35);
      openModals.push(t);
    });

    const cardCounterMap = new WeakMap();
    let cardCount = 0;
    document.querySelectorAll(".product-card, .card, [data-product-id], [data-id]").forEach(c => {
      if (isVisibleDom(c)) {
        cardCount++;
        cardCounterMap.set(c, cardCount);
      }
    });

    const uiElements = [];
    const clickableNodes = document.querySelectorAll("button, a, [role='button'], input[type='submit'], input[type='button'], .category-card, .cat-pill, [onclick]");
    for (const el of clickableNodes) {
      if (uiElements.length >= 45) break;
      if (!isVisibleDom(el)) continue;
      const r = el.getBoundingClientRect();
      const inView = (r.top >= -120 && r.bottom <= window.innerHeight + 250);
      const isCardChild = !!el.closest(".product-card, .card");
      if (isCardChild && !inView) continue;

      const label = inferButtonLabel(el);
      if (!label) continue;
      const ctx = inferElementContext(el, cardCounterMap);
      const idx = liveElementRefs.length;
      liveElementRefs.push(el);
      uiElements.push(`${idx}|${label}|${ctx}`);
    }

    const uiInputs = [];
    const inputNodes = document.querySelectorAll("input:not([type='hidden']):not([type='submit']):not([type='button']), select, textarea");
    for (const el of inputNodes) {
      if (uiInputs.length >= 12) break;
      if (!isVisibleDom(el)) continue;
      const idx = liveInputRefs.length;
      liveInputRefs.push(el);
      const label = (
        el.getAttribute("placeholder") || el.getAttribute("aria-label") ||
        el.closest("label, .form-group")?.querySelector("label")?.textContent ||
        el.id || el.name || "Input"
      ).replace(/\s+/g, " ").trim().slice(0, 30);

      let opts = "";
      if (el.tagName === "SELECT") {
        opts = [...el.options].slice(0, 15).map(o => `${o.value}:${o.textContent.trim()}`).join(",");
      }
      uiInputs.push(`${idx}|${el.tagName.toLowerCase()}|${label}|${String(el.value || "").slice(0, 25)}|${opts}`);
    }

    // ক্যাটালগের ম্যাচিং পণ্যগুলো সবার আগে রেখে মোট ৭৫টি পাঠাই যাতে ৩০০ পণ্য থাকলেও মিস না হয়!
    const allProds = getProductsSafe();
    const matchedFirst = findAccurateProductsInstant(query);
    const matchedIds = new Set(matchedFirst.map(p => String(p.id)));
    const combined = [...matchedFirst, ...allProds.filter(p => !matchedIds.has(String(p.id)))].slice(0, 75);
    const catalog = combined.map(p => `${p.id}|${String(p.name || "").slice(0, 42)}|${Number(p.price || 0)}|${String(p.category || "")}`);

    const detModal = document.getElementById("detailsModal");
    let openProduct = null;
    if (detModal && detModal.classList.contains("active")) {
      const title = (detModal.querySelector(".details-title, h2, h3")?.textContent || "").trim();
      const p = allProds.find(x => x.name === title || String(x.id) === String(lastActiveProductId));
      openProduct = p ? { id: p.id, name: p.name, price: p.price } : { title };
    }

    return {
      pageState: { scrollY: Math.round(window.scrollY), openModals, openProduct },
      uiElements,
      uiInputs,
      catalog
    };
  }

  /* ==================== পেজ স্ক্রল ও স্টেপ এক্সিকিউটর ==================== */
  function performPageScroll(dir) {
    const d = String(dir || "down").toLowerCase();
    const activeModalBody = document.querySelector(".modal.active .modal-content, .modal.active .modal-body");
    const step = Math.round(window.innerHeight * 0.72);

    if (activeModalBody && activeModalBody.scrollHeight > activeModalBody.clientHeight + 20) {
      if (d === "top") activeModalBody.scrollTo({ top: 0, behavior: "smooth" });
      else if (d === "bottom") activeModalBody.scrollTo({ top: activeModalBody.scrollHeight, behavior: "smooth" });
      else if (d === "up") activeModalBody.scrollBy({ top: -320, behavior: "smooth" });
      else activeModalBody.scrollBy({ top: 320, behavior: "smooth" });
      return;
    }

    if (d === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    else if (d === "bottom") window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
    else if (d === "up") window.scrollBy({ top: -step, behavior: "smooth" });
    else window.scrollBy({ top: step, behavior: "smooth" });
  }

  async function executeAgentSteps(steps, fallbackReply, queryText) {
    let finalReply = fallbackReply;
    if (!Array.isArray(steps) || !steps.length) return finalReply;

    for (const step of steps) {
      if (!step || !step.type) continue;
      const t = String(step.type).toLowerCase();

      if (t === "scroll") {
        performPageScroll(step.dir || "down");
      } else if (t === "click") {
        const el = liveElementRefs[Number(step.index)];
        if (el && document.body.contains(el)) {
          triggerRealUserClick(el);
        } else {
          clickNamedButtonDirectly(step.label || queryText);
        }
      } else if (t === "fill") {
        const el = liveInputRefs[Number(step.index)];
        if (el && document.body.contains(el)) {
          try {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            const val = String(step.value ?? "");
            if (el.tagName === "SELECT") {
              const vLow = val.toLowerCase();
              const opt = [...el.options].find(o => o.value.toLowerCase() === vLow || o.textContent.toLowerCase().includes(vLow));
              if (opt) el.value = opt.value;
              el.dispatchEvent(new Event("change", { bubbles: true }));
            } else {
              el.focus();
              el.value = val;
              el.dispatchEvent(new Event("input", { bubbles: true }));
              el.dispatchEvent(new Event("change", { bubbles: true }));
            }
          } catch {}
        }
      } else if (t === "show_products") {
        const ids = Array.isArray(step.ids) ? step.ids : [];
        const allMap = new Map(getProductsSafe().map(p => [String(p.id), p]));
        const matched = ids.map(id => allMap.get(String(id))).filter(Boolean);
        const searchTerm = step.search_term || extractEnglishSearchTerm(queryText);

        if (matched.length) {
          lastShownProducts = matched.slice(0, 8);
          showResultsOnMainPage(matched.map(p => p.id), String(step.label || queryText).slice(0, 28), step.sort || "", searchTerm);
        } else if (searchTerm) {
          triggerNativeSiteSearch(searchTerm);
        }
      } else if (t === "open_details") {
        const prod = getProductsSafe().find(x => String(x.id) === String(step.id));
        if (prod && verifyProductMatchesQuery(prod, queryText) && typeof openDetailsModal === "function") {
          lastActiveProductId = prod.id;
          if (typeof closeAllOverlays === "function") closeAllOverlays();
          if (window.innerWidth <= 768) minimizeShopCard();
          openDetailsModal(prod.id);
          finalReply = `${prod.name} এর বিস্তারিত দেখাচ্ছি।`;
        } else {
          const localBest = findAccurateProductsInstant(queryText)[0];
          if (localBest && verifyProductMatchesQuery(localBest, queryText) && typeof openDetailsModal === "function") {
            lastActiveProductId = localBest.id;
            if (typeof closeAllOverlays === "function") closeAllOverlays();
            if (window.innerWidth <= 768) minimizeShopCard();
            openDetailsModal(localBest.id);
            finalReply = `${localBest.name} এর বিস্তারিত দেখাচ্ছি।`;
          } else {
            finalReply = "দুঃখিত, এই নামের কোনো পণ্য আমাদের স্টোরে পাওয়া যায়নি।";
          }
        }
      } else if (t === "open_order") {
        const prod = getProductsSafe().find(x => String(x.id) === String(step.id)) || findAccurateProductsInstant(queryText)[0];
        if (prod && verifyProductMatchesQuery(prod, queryText) && typeof openOrderModal === "function") {
          lastActiveProductId = prod.id;
          if (typeof closeAllOverlays === "function") closeAllOverlays();
          if (window.innerWidth <= 768) minimizeShopCard();
          openOrderModal(prod.id, step.size || null);
          autoFillVoiceCheckout(queryText);
          finalReply = `${prod.name} এর অর্ডার ফর্ম খুলে দিয়েছি।`;
        } else {
          finalReply = "দুঃখিত, এই নামের কোনো পণ্য আমাদের স্টোরে পাওয়া যায়নি।";
        }
      } else if (t === "add_to_cart") {
        const prod = getProductsSafe().find(x => String(x.id) === String(step.id)) || findAccurateProductsInstant(queryText)[0];
        if (prod && typeof addToCart === "function") {
          lastActiveProductId = prod.id;
          addToCart(prod.id, step.size || "");
        }
      } else if (t === "filter_category" && step.category) {
        const vc = getCategoriesSafe().find(c => c.name.toLowerCase() === String(step.category).toLowerCase());
        if (vc && typeof filterByCategory === "function") {
          if (typeof closeAllOverlays === "function") closeAllOverlays();
          filterByCategory(vc.name);
          lastShownProducts = getProductsSafe().filter(p => p.category === vc.name).slice(0, 8);
        }
      } else if (t === "reset_store") {
        if (typeof closeAllOverlays === "function") closeAllOverlays();
        if (typeof window.__CM_ORIG_RESET__ === "function") window.__CM_ORIG_RESET__();
        else if (typeof resetFilter === "function") resetFilter();
      } else if (t === "close_modal") {
        if (typeof closeAllOverlays === "function") closeAllOverlays();
      } else if (t === "track_order") {
        const info = await fetchLiveOrderVoice(step.order_id || "");
        if (info) {
          finalReply = info.spoken;
          if (info.oid && typeof viewOrderTracking === "function") {
            if (typeof closeAllOverlays === "function") closeAllOverlays();
            if (window.innerWidth <= 768) minimizeShopCard();
            viewOrderTracking(info.oid);
          }
        }
      } else if (t === "open_whatsapp") {
        const waEl = document.getElementById("floatWaBtn") || document.getElementById("waHelpHeaderBtn") || document.getElementById("navContactWa");
        const waUrl = waEl ? waEl.href : `https://wa.me/8801767068529?text=${encodeURIComponent("আসসালামু আলাইকুম! Chitro Mart BD থেকে সাহায্য চাচ্ছি।")}`;
        window.open(waUrl, "_blank", "noopener");
      }
    }

    return finalReply;
  }

  function injectUI() {
    hookMainStoreRenderer();
    if (!document.getElementById("cmGoCss")) {
      const st = document.createElement("style");
      st.id = "cmGoCss"; st.textContent = CSS;
      document.head.appendChild(st);
    }

    if (!document.getElementById("cmShopLauncher")) {
      const w = document.createElement("div");
      w.id = "cmShopLauncher"; w.className = "cm-go-launcher";
      w.innerHTML = `
        <div class="cm-go-ava-btn" id="cmGoLaunchBtn" title="চিত্রাকে কল করুন">
          <div class="cm-go-ava-inner">${MINI_CHITRA_SVG}</div>
          <span class="cm-go-online"></span>
        </div>
        <div class="cm-go-bubble" id="cmGoBubble">
          <button type="button" class="cm-go-bclose" id="cmGoBubbleClose">&times;</button>
          <div style="color:#0ea646;font-size:10.5px;font-weight:800"><i class="fa-solid fa-headset"></i> CHITRO AI DESK</div>
          <div>আমাকে কল করুন, আমি আপনাকে সাহায্য করতে পারি!</div>
        </div>`;
      document.body.appendChild(w);
    }

    if (!document.getElementById("cmShopAssistCard")) {
      const c = document.createElement("div");
      c.id = "cmShopAssistCard"; c.className = "cm-go-card";
      c.innerHTML = `
        <div class="cm-go-top">
          <div class="cm-go-top-left">
            <div class="cm-go-mini-pic">${MINI_CHITRA_SVG}</div>
            <div><div class="cm-go-title">Chitra • Help Desk</div><div class="cm-go-sub" id="cmGoStatusSub">Calling...</div></div>
          </div>
          <div class="cm-go-top-right">
            <span class="cm-go-timer" id="cmGoTimer">0:00</span>
            <button type="button" class="cm-go-x" id="cmGoCloseX" title="ছোট করুন">&times;</button>
          </div>
        </div>
        <div class="cm-go-stage" id="cmGoStage">${OFFICE_SCENE_SVG}</div>
        <div class="cm-go-body">
          <div class="cm-go-caption" id="cmGoCaption">📞 কল করা হচ্ছে...</div>
          <div class="cm-go-live-bar" id="cmGoLiveBar">
            <span id="cmMicStatusText">📞 রিং হচ্ছে...</span>
            <div class="cm-audio-wave" id="cmAudioWave" title="ভয়েস তরঙ্গ">
              <span class="cm-wave-bar"></span>
              <span class="cm-wave-bar"></span>
              <span class="cm-wave-bar"></span>
              <span class="cm-wave-bar"></span>
              <span class="cm-wave-bar"></span>
            </div>
          </div>
          <div class="cm-go-btns">
            <button type="button" class="cm-go-btn-talk" id="cmGoBtnTalk"><i class="fa-solid fa-phone-volume"></i> Ringing...</button>
            <button type="button" class="cm-go-btn-end" id="cmGoBtnEnd"><i class="fa-solid fa-phone-slash"></i> End call</button>
          </div>
          <div class="cm-go-foot-note">
            <span>CHITRO MART BD • স্মার্ট AI</span>
            <button type="button" class="cm-go-type-link" id="cmGoToggleType">লিখে বলুন</button>
          </div>
          <form class="cm-go-type-row" id="cmGoTypeForm">
            <input type="text" id="cmGoTypeInp" placeholder="যেমন: কিছু ঘড়ি দেখাও বা Live Chat চাপো...">
            <button type="submit">পাঠান</button>
          </form>
        </div>`;
      document.body.appendChild(c);
    }

    if (!document.getElementById("cmSaMiniBar")) {
      const mb = document.createElement("div");
      mb.id = "cmSaMiniBar"; mb.className = "cm-go-minibar";
      mb.innerHTML = `<div style="width:28px;height:28px;border-radius:50%;overflow:hidden">${MINI_CHITRA_SVG}</div><span style="font-size:11.5px;font-weight:700;cursor:pointer" id="cmGoMiniOpen">📞 চিত্রা শুনছে... বলুন</span><button type="button" onclick="window.__cmEndFastCall()" style="background:#ef4444;color:#fff;border:none;border-radius:50px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer">End</button>`;
      document.body.appendChild(mb);
    }

    document.getElementById("cmGoLaunchBtn").onclick = startShopCall;
    document.getElementById("cmGoBubble").onclick = (e) => { if (e.target.id !== "cmGoBubbleClose") startShopCall(); };
    document.getElementById("cmGoBubbleClose").onclick = (e) => { e.stopPropagation(); document.getElementById("cmGoBubble").style.display = "none"; };
    document.getElementById("cmGoCloseX").onclick = minimizeShopCard;
    document.getElementById("cmGoMiniOpen").onclick = expandShopCard;
    document.getElementById("cmGoBtnEnd").onclick = endShopCall;
    window.__cmEndFastCall = endShopCall;

    document.getElementById("cmGoToggleType").onclick = () => {
      document.getElementById("cmGoTypeForm").classList.toggle("show");
      document.getElementById("cmGoTypeInp").focus();
    };
    document.getElementById("cmGoTypeForm").onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById("cmGoTypeInp"), v = (inp.value || "").trim();
      if (!v || isThinking) return;
      inp.value = "";
      stopRings();
      stopListening();
      processCustomerQueryInstant(v, []);
    };

    document.getElementById("cmGoBtnTalk").onclick = () => {
      if (isRinging) return;
      if (isSpeaking) {
        stopAudioPlayback(false);
        startAutoListeningLoop();
      } else if (isListening) {
        clearTimeout(speechSilenceTimer);
        const txt = (accumulatedSessionText + " " + currentInterimText).replace(/\s+/g, " ").trim();
        if (txt.length >= 2) {
          const alts = activeAltTexts.slice();
          accumulatedSessionText = "";
          currentInterimText = "";
          activeAltTexts = [];
          stopListening();
          processCustomerQueryInstant(txt, alts);
        }
      } else if (!isThinking) {
        startAutoListeningLoop();
      }
    };
  }

  function startShopCall() {
    isCallActive = true;
    callSec = 0;
    clearInterval(callTimerId);
    document.getElementById("cmGoTimer").textContent = "0:00";

    document.getElementById("cmShopLauncher").style.display = "none";
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopAssistCard").classList.add("active");

    fetch(`/api/chatbot?tts=${encodeURIComponent(SALAM_GREETING)}`).catch(() => {});

    startThreeRingsThenAnswer(() => {
      if (!isCallActive) return;
      callTimerId = setInterval(() => {
        callSec++;
        const tEl = document.getElementById("cmGoTimer");
        if (tEl) tEl.textContent = `${Math.floor(callSec / 60)}:${String(callSec % 60).padStart(2, "0")}`;
      }, 1000);
      setCaption(SALAM_GREETING);
      speakCuteVoice(SALAM_GREETING);
    });
  }

  function minimizeShopCard() {
    document.getElementById("cmShopAssistCard").classList.remove("active");
    if (isCallActive) document.getElementById("cmSaMiniBar").classList.add("active");
    else document.getElementById("cmShopLauncher").style.display = "flex";
  }

  function expandShopCard() {
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopAssistCard").classList.add("active");
  }

  function endShopCall() {
    isCallActive = false;
    isThinking = false;
    clearInterval(callTimerId);
    clearTimeout(listenScheduleTimer);
    clearTimeout(speechSilenceTimer);
    stopRings();
    stopAudioPlayback(true);
    stopListening();
    stopWaveVisualizer();
    document.getElementById("cmShopAssistCard").classList.remove("active");
    document.getElementById("cmSaMiniBar").classList.remove("active");
    document.getElementById("cmShopLauncher").style.display = "flex";
  }

  function setCaption(txt) {
    const el = document.getElementById("cmGoCaption");
    if (el) el.textContent = txt;
  }

  function setUiState(state) {
    const sub = document.getElementById("cmGoStatusSub");
    const btn = document.getElementById("cmGoBtnTalk");
    const stage = document.getElementById("cmGoStage");
    const micTxt = document.getElementById("cmMicStatusText");
    if (stage) stage.classList.toggle("cm-go-speaking", state === "speaking");
    if (!sub || !btn) return;

    if (state === "ringing") {
      sub.textContent = "Ringing...";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-phone-volume"></i> Ringing...';
      if (micTxt) micTxt.innerHTML = '📞 কল হচ্ছে (৩ বার রিং)...';
      stopWaveVisualizer();
    } else if (state === "speaking") {
      sub.textContent = "Speaking...";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop talking';
      if (micTxt) micTxt.innerHTML = '🔊 চিত্রা বলছে...';
      startWaveVisualizer();
    } else if (state === "preparing") {
      sub.textContent = "Mic starting...";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-microphone"></i> চালু হচ্ছে...';
      if (micTxt) micTxt.innerHTML = '⏳ মাইক প্রস্তুত হচ্ছে...';
      stopWaveVisualizer();
    } else if (state === "listening") {
      sub.textContent = "Listening... বলুন!";
      btn.className = "cm-go-btn-talk listening";
      btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> বলা শেষ হলে পাঠান';
      if (micTxt) micTxt.innerHTML = '🔴 এখনই বলুন (শুনছি)';
      startWaveVisualizer();
    } else if (state === "thinking") {
      sub.textContent = "Processing...";
      btn.className = "cm-go-btn-talk thinking";
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> দেখছি...';
      if (micTxt) micTxt.innerHTML = '⚡ কাজ করছি...';
      stopWaveVisualizer();
    } else {
      sub.textContent = "Ready";
      btn.className = "cm-go-btn-talk";
      btn.innerHTML = '<i class="fa-solid fa-microphone"></i> কথা বলুন';
      if (micTxt) micTxt.innerHTML = 'কথা বলতে প্রস্তুত';
      stopWaveVisualizer();
    }
  }

  function stopAudioPlayback(clearSrc = false) {
    isSpeaking = false;
    clearTimeout(loadWatchdog);
    clearTimeout(speakWatchdog);
    chitraAudio.onplaying = null;
    chitraAudio.onended = null;
    chitraAudio.onerror = null;
    try {
      chitraAudio.pause();
      chitraAudio.currentTime = 0;
      if (clearSrc) chitraAudio.removeAttribute("src");
    } catch {}
  }

  function speakCuteVoice(text) {
    stopListening();
    stopAudioPlayback(false);

    const clean = String(text || "").replace(/<[^>]*>/g, " ").replace(/[*_#`~]/g, "").replace(/\s+/g, " ").trim();
    if (!clean || !isCallActive) {
      if (isCallActive) startAutoListeningLoop();
      return;
    }

    isSpeaking = true;
    lastBotSpokenText = clean.toLowerCase();
    setUiState("speaking");

    const done = () => {
      if (!isSpeaking) return;
      stopAudioPlayback(false);
      if (isCallActive && !isThinking && !isRinging) {
        startAutoListeningLoop();
      }
    };

    chitraAudio.onplaying = () => {
      clearTimeout(loadWatchdog);
      clearTimeout(speakWatchdog);
      const durMs = (Number.isFinite(chitraAudio.duration) && chitraAudio.duration > 0)
        ? Math.ceil(chitraAudio.duration * 1000) + 550
        : Math.min(11000, Math.max(3000, clean.length * 115));
      speakWatchdog = setTimeout(done, durMs);
    };
    chitraAudio.onended = done;
    chitraAudio.onerror = done;

    loadWatchdog = setTimeout(done, 7500);
    chitraAudio.src = `/api/chatbot?tts=${encodeURIComponent(clean)}`;
    const p = chitraAudio.play();
    if (p && p.catch) p.catch(done);
  }

  function stopListening() {
    isListening = false;
    clearTimeout(speechSilenceTimer);
    clearTimeout(listenScheduleTimer);
    if (recInstance) {
      try {
        recInstance.onstart = null;
        recInstance.onresult = null;
        recInstance.onerror = null;
        recInstance.onend = null;
        recInstance.abort();
      } catch {}
      recInstance = null;
    }
  }

  /* ==================== পুরো কথা শোনার স্পিচ ইঞ্জিন ==================== */
  function spawnRecognizer() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !isCallActive || isSpeaking || isThinking || isRinging) return;

    try {
      const r = new SR();
      r.lang = "bn-BD";
      r.continuous = true;
      r.interimResults = true;
      r.maxAlternatives = 3;
      recInstance = r;

      r.onstart = () => {
        if (isCallActive && isListening && !isSpeaking && !isThinking) {
          setUiState("listening");
        }
      };

      r.onresult = (e) => {
        if (isSpeaking || isThinking || !isCallActive) return;

        let finalPart = "";
        let interimPart = "";
        const altSet = new Set();

        for (let i = e.resultIndex; i < e.results.length; i++) {
          const resObj = e.results[i];
          if (resObj && resObj[0]) {
            if (resObj.isFinal) {
              finalPart += resObj[0].transcript + " ";
            } else {
              interimPart += resObj[0].transcript;
            }
            if (resObj.length > 1 && resObj[1]?.transcript) altSet.add(resObj[1].transcript.trim());
            if (resObj.length > 2 && resObj[2]?.transcript) altSet.add(resObj[2].transcript.trim());
          }
        }

        if (finalPart) accumulatedSessionText += finalPart;
        currentInterimText = interimPart;
        activeAltTexts = Array.from(altSet).filter(Boolean).slice(0, 4);

        const liveSentence = (accumulatedSessionText + " " + currentInterimText).replace(/\s+/g, " ").trim();
        if (!liveSentence) return;

        setCaption(`শুনছি: "${liveSentence}"`);
        clearTimeout(speechSilenceTimer);

        speechSilenceTimer = setTimeout(() => {
          const fullQuery = (accumulatedSessionText + " " + currentInterimText).replace(/\s+/g, " ").trim();
          const finalAlts = activeAltTexts.slice();
          accumulatedSessionText = "";
          currentInterimText = "";
          activeAltTexts = [];

          if (fullQuery.length >= 2) {
            stopListening();
            processCustomerQueryInstant(fullQuery, finalAlts);
          }
        }, 1400);
      };

      r.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          stopListening();
          accumulatedSessionText = "";
          currentInterimText = "";
          setUiState("idle");
          setCaption("মাইক্রোফোন পারমিশন নেই—নিচের বক্সে লিখে পাঠান।");
          document.getElementById("cmGoTypeForm")?.classList.add("show");
        }
      };

      r.onend = () => {
        recInstance = null;
        if (isCallActive && isListening && !isSpeaking && !isThinking && !isRinging) {
          listenScheduleTimer = setTimeout(() => {
            if (isCallActive && isListening && !isSpeaking && !isThinking && !recInstance) {
              spawnRecognizer();
            }
          }, 50);
        }
      };

      r.start();
    } catch {
      recInstance = null;
      if (isCallActive && isListening && !isSpeaking && !isThinking) {
        listenScheduleTimer = setTimeout(spawnRecognizer, 350);
      }
    }
  }

  function startAutoListeningLoop() {
    if (!isCallActive || isSpeaking || isThinking || isListening || isRinging) return;

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setUiState("idle");
      setCaption("এই ব্রাউজারে ভয়েস সাপোর্ট নেই—নিচে লিখে বলুন।");
      document.getElementById("cmGoTypeForm")?.classList.add("show");
      return;
    }

    stopListening();
    accumulatedSessionText = "";
    currentInterimText = "";
    activeAltTexts = [];
    isListening = true;
    setUiState("preparing");
    spawnRecognizer();
  }

  function isEchoOfBotSpeech(query) {
    if (!lastBotSpokenText) return false;
    const q = String(query || "").trim().toLowerCase();
    if (!q) return false;
    if (lastBotSpokenText.includes(q) && q.length > 5) return true;
    const botTokens = lastBotSpokenText.split(/[\s,।?!.]+/).filter(t => t.length >= 3);
    const qTokens = q.split(/[\s,।?!.]+/).filter(t => t.length >= 3);
    if (qTokens.length > 0) {
      const overlap = qTokens.filter(t => botTokens.includes(t)).length;
      if (overlap / qTokens.length >= 0.78 && qTokens.length >= 2) return true;
    }
    return false;
  }

  async function fetchJsonHardTimeout(url, bodyObj, timeoutMs = 4500) {
    const ctrl = new AbortController();
    const tId = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify(bodyObj)
      });
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(tId);
    }
  }

  /* ==================== মূল কমান্ড প্রসেসর (১০০% হ্যাং-মুক্ত) ==================== */
  async function processCustomerQueryInstant(query, altQueries = []) {
    stopListening();

    if (isEchoOfBotSpeech(query)) {
      startAutoListeningLoop();
      return;
    }

    isThinking = true;
    setUiState("thinking");
    setCaption(`আপনি বললেন: "${query}"`);

    let reply = "";
    try {
      // ১. নাম/ফোন থাকলে অর্ডার ফর্ম অটো-ফিলাপ
      const autofilled = autoFillVoiceCheckout(query);

      // ২. বাটনে চাপ দেওয়ার কমান্ড হলে সাথে সাথে রিয়েল ক্লিক
      if (/বাটন|চাপ|টিপ|ক্লিক|প্রেস|লাইভ|চ্যাট|চেট|chat/i.test(query)) {
        const directClicked = clickNamedButtonDirectly(query);
        if (directClicked) {
          reply = "বাটনে ক্লিক করে দিয়েছি।";
          setCaption(`আপনি: "${query}"\nচিত্রা: ${reply}`);
          speakCuteVoice(reply);
          return;
        }
      }

      // ৩. স্ক্রল কমান্ড
      if (/স্ক্রল|নিচে\s*যাও|উপরে\s*যাও|নামো|তোলো|scroll/i.test(query)) {
        const dir = /উপরে|up|top/i.test(query) ? (/একদম|top/i.test(query) ? "top" : "up") : (/একদম|bottom/i.test(query) ? "bottom" : "down");
        performPageScroll(dir);
        reply = (dir === "up" || dir === "top") ? "উপরে স্ক্রল করে দিয়েছি।" : "নিচে স্ক্রল করে দিয়েছি।";
        setCaption(`আপনি: "${query}"\nচিত্রা: ${reply}`);
        speakCuteVoice(reply);
        return;
      }

      // ৪. প্রোডাক্ট খোঁজা বা ডিটেইলস/অর্ডার
      const instantMatched = findAccurateProductsInstant(query);
      const isDetailOrOrder = /বিস্তারিত|ডিটেইলস|details|অর্ডার|কিনব|নিব/i.test(query);

      if (isDetailOrOrder && instantMatched.length > 0) {
        const target = instantMatched[0];
        lastActiveProductId = target.id;
        if (typeof closeAllOverlays === "function") closeAllOverlays();
        if (window.innerWidth <= 768) minimizeShopCard();

        if (/অর্ডার|কিনব|নিব/i.test(query)) {
          if (typeof openOrderModal === "function") openOrderModal(target.id, null);
          reply = `${target.name} এর অর্ডার ফর্ম খুলে দিয়েছি।`;
        } else {
          if (typeof openDetailsModal === "function") openDetailsModal(target.id);
          reply = `${target.name} এর বিস্তারিত দেখাচ্ছি।`;
        }
        setCaption(`আপনি: "${query}"\nচিত্রা: ${reply}`);
        speakCuteVoice(reply);
        chatHistory.push({ role: "user", text: query }, { role: "assistant", text: reply });
        return;
      }

      if (!isDetailOrOrder && instantMatched.length > 0) {
        if (typeof closeAllOverlays === "function") closeAllOverlays();
        lastShownProducts = instantMatched.slice(0, 8);
        const searchTerm = extractEnglishSearchTerm(query);
        showResultsOnMainPage(instantMatched.map(p => p.id), query.slice(0, 26), "", searchTerm);
        reply = `আপনার জন্য সেরা ${instantMatched.length}টি পণ্য সাজিয়ে দিয়েছি।`;
        setCaption(`আপনি: "${query}"\nচিত্রা: ${reply}`);
        speakCuteVoice(reply);
        chatHistory.push({ role: "user", text: query }, { role: "assistant", text: reply });
        return;
      }

      // ৫. যদি storeData না থাকে বা জটিল কথা হয়, ব্যাকএন্ড AI কল (৪.৫ সেকেন্ড হার্ড টাইমআউট সহ)
      const { pageState, uiElements, uiInputs, catalog } = scanSiteContext(query);
      const categories = getCategoriesSafe().map(c => c.name);
      const s = typeof getSettings === "function" ? getSettings() : {};

      const j = await fetchJsonHardTimeout("/api/chatbot", {
        query,
        altQueries,
        history: chatHistory.slice(-3),
        pageState,
        uiElements,
        uiInputs,
        catalog,
        categories,
        lastShown: lastShownProducts.map((p, idx) => ({ num: idx + 1, id: p.id, name: p.name, price: p.price })),
        settings: { dhakaCharge: s.dhakaCharge || 70, outsideCharge: s.outsideCharge || 130 }
      }, 4500);

      if (!isCallActive) return;

      const dec = (j && j.ok && j.result) ? j.result : null;
      const steps = Array.isArray(dec?.steps) ? dec.steps : [];

      if (dec && dec.reply_bn) {
        reply = String(dec.reply_bn);
        reply = await executeAgentSteps(steps, reply, query);
      } else {
        // ব্যাকএন্ড না পাওয়া গেলেও সাইটের নিজস্ব সার্চ বক্স দিয়ে শেষ চেষ্টা
        const fallbackTerm = extractEnglishSearchTerm(query);
        if (fallbackTerm && triggerNativeSiteSearch(fallbackTerm)) {
          reply = `"${fallbackTerm}" লিখে সাইটে খুঁজে দিয়েছি।`;
        } else {
          reply = "দুঃখিত, এই নামে কোনো পণ্য স্টোরে খুঁজে পাইনি।";
        }
      }

      if (autofilled.phone || autofilled.name) {
        reply = `${autofilled.name ? autofilled.name + " ভাই, " : ""}আপনার তথ্য অর্ডারে বসিয়ে দিয়েছি।`;
      }

      setCaption(`আপনি: "${query}"\nচিত্রা: ${reply}`);
      speakCuteVoice(reply);
      chatHistory.push({ role: "user", text: query }, { role: "assistant", text: reply });
      if (chatHistory.length > 6) chatHistory = chatHistory.slice(-6);
    } finally {
      // যেকোনো অবস্থাতেই চাকা ঘুরা বন্ধ হবে—কখনোই ৩৫ সেকেন্ড হ্যাং হবে না!
      isThinking = false;
    }
  }

  async function fetchLiveOrderVoice(oid) {
    if (typeof FB_URL === "undefined") return null;
    try {
      if (oid) {
        const o = await (await fetch(`${FB_URL}/orders/${encodeURIComponent(oid)}.json?t=${Date.now()}`)).json();
        if (o) return { oid: o.orderId || oid, spoken: `আপনার অর্ডার ${o.orderId || oid} এখন ${o.status || "Pending"} অবস্থায় আছে। অবস্থান: ${o.currentLocation || "প্রসেসিং চলছে"}।` };
      } else if (typeof currentUser !== "undefined" && currentUser && currentUser.phone) {
        const all = (await (await fetch(`${FB_URL}/orders.json?t=${Date.now()}`)).json()) || {};
        const myL = Object.values(all).filter(x => x && x.customerPhone === currentUser.phone);
        const latest = myL[myL.length - 1];
        if (latest) return { oid: latest.orderId, spoken: `আপনার সর্বশেষ অর্ডার ${latest.orderId} এখন ${latest.status || "Pending"} অবস্থায় আছে। অবস্থান: ${latest.currentLocation || "প্রসেসিং চলছে"}।` };
        return { oid: "", spoken: "আপনার নম্বরে এখনো কোনো অর্ডার পাওয়া যায়নি।" };
      }
    } catch {}
    return null;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectUI);
  else injectUI();
})();
