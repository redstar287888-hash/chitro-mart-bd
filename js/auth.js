/* =========================================================
   CHITRO MART BD — Auth, Google Sign-In, Email OTP & 7-SIM Validation (js/auth.js)
   ========================================================= */

const VALID_BD_PREFIX = /^(013|014|015|016|017|018|019)\d{8}$/;
const DISPOSABLE_DOMAINS = [
    'tempmail.com', 'temp-mail.org', '10minutemail.com', 'guerrillamail.com',
    'mailinator.com', 'yopmail.com', 'trashmail.com', 'getnada.com',
    'mohmal.com', 'dispostable.com', 'maildrop.cc', 'fakeinbox.com'
];

const AUTH_SC_META = [
    { title: "ক্রেতাদের আস্থা ও রিভিউ", desc: "যাচাইকৃত ক্রেতাদের অভিজ্ঞতা দেখুন এবং নিশ্চিন্তে প্রিমিয়াম মানের পণ্য অর্ডার করুন।" },
    { title: "লাইভ অর্ডার ট্র্যাকিং", desc: "প্যাকেজ ডিসপ্যাচ থেকে শুরু করে আপনার হাত পর্যন্ত রিয়েল-টাইম ডেলিভারি আপডেট জানুন।" },
    { title: "৬৪ জেলায় দ্রুত ডেলিভারি", desc: "ঢাকায় ২৪–৪৮ ঘণ্টা এবং দেশের যেকোনো জেলায় ৪৮–৭২ ঘণ্টার মধ্যে নিরাপদ হোম ডেলিভারি।" }
];

let signupOtpStepActive = false;
let signupResendTimer = null;

/* 1. Strict BD 7-SIM Phone & Real Email Validators */
function validateBdRealPhone(raw) {
    const p = String(raw || '').trim();
    if (!VALID_BD_PREFIX.test(p)) {
        return { ok: false, msg: 'সঠিক ১১ ডিজিটের বিডি সিম নম্বর দিন (013, 014, 015, 016, 017, 018 বা 019 দিয়ে শুরু)!' };
    }
    const tail = p.slice(3);
    if (
        /^(\d)\1{7}$/.test(tail) ||
        /^(\d)\1{6}/.test(tail) ||
        tail === '12345678' || tail === '87654321' ||
        tail === '01234567' || tail === '11223344'
    ) {
        return { ok: false, msg: 'অনুগ্রহ করে আপনার আসল মোবাইল নম্বর দিন (ভুয়া/আন্দাজে নম্বর গ্রহণযোগ্য নয়)!' };
    }
    return { ok: true, phone: p };
}

function validateRealEmail(raw) {
    const email = String(raw || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
        return { ok: false, msg: 'সঠিক Email Address দিন (যেমন: name@gmail.com)!' };
    }
    const domain = email.split('@')[1] || '';
    if (DISPOSABLE_DOMAINS.some(d => domain === d || domain.endsWith('.' + d))) {
        return { ok: false, msg: 'অস্থায়ী (Temp Mail) ইমেইল দিয়ে অ্যাকাউন্ট খোলা যাবে না! আপনার আসল Email দিন।' };
    }
    return { ok: true, email };
}

function safeEmailKey(email) {
    return btoa(unescape(encodeURIComponent(email.toLowerCase()))).replace(/[+/=]/g, m => ({ '+': '-', '/': '_', '=': '' }[m]));
}

/* 2. Split Auth Modal Showcase & Navigation */
function browseStoreWithoutLogin() {
    pendingAfterAuth = null;
    closeAllOverlays();
    $('products-section')?.scrollIntoView({ behavior: 'smooth' });
}
function goAuthShowcase(idx) {
    const slides = document.querySelectorAll('#authShowcaseStage .cm-sc-slide');
    const dots = document.querySelectorAll('#authShowcaseDots .cm-sc-dot');
    if (!slides.length) return;
    authShowcaseIdx = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === authShowcaseIdx));
    dots.forEach((d, i) => d.classList.toggle('active', i === authShowcaseIdx));
    const m = AUTH_SC_META[authShowcaseIdx];
    if ($('authLeftHeading')) $('authLeftHeading').textContent = m.title;
    if ($('authLeftText')) $('authLeftText').textContent = m.desc;
}
function stepAuthShowcase(d) { goAuthShowcase(authShowcaseIdx + d); startAuthShowcase(); }
function startAuthShowcase() { clearInterval(authShowcaseTimer); authShowcaseTimer = setInterval(() => goAuthShowcase(authShowcaseIdx + 1), 4500); }

function openAccountHub() {
    if (currentUser) {
        if (typeof openProfileModal === 'function') openProfileModal();
    } else {
        pendingAfterAuth = null;
        openAuthTab('loginPane');
    }
}

function openAuthTab(pId) {
    resetSignupOtpFlow();
    ['loginErr', 'signupErr', 'forgotErr', 'forgotOk', 'gPhoneErr'].forEach(id => { if ($(id)) $(id).style.display = 'none'; });
    openModal('authModal');
    startAuthShowcase();
    switchAuthTab(pId, $({ loginPane: 'tabBtnLogin', signupPane: 'tabBtnSignup', forgotPane: 'tabBtnForgot' }[pId] || 'tabBtnLogin'));
}

function switchAuthTab(pId, btn) {
    document.querySelectorAll('#authModal .tab-pane, #authTabBar .tab-btn').forEach(e => e.classList.remove('active'));
    if ($(pId)) $(pId).classList.add('active');
    if (btn) btn.classList.add('active');
    const isGPhone = pId === 'googlePhonePane', isForgot = pId === 'forgotPane', isSignup = pId === 'signupPane';
    if ($('googleAuthTopBox')) $('googleAuthTopBox').style.display = (isGPhone || isForgot) ? 'none' : 'block';
    if ($('authTabBar')) $('authTabBar').style.display = isGPhone ? 'none' : 'flex';
    if ($('cmBrowseBox')) $('cmBrowseBox').style.display = isGPhone ? 'none' : 'flex';
    if ($('cmSwitchToSignupRow')) $('cmSwitchToSignupRow').style.display = (!isSignup && !isForgot && !isGPhone) ? 'block' : 'none';
    if ($('cmSwitchToLoginRow')) $('cmSwitchToLoginRow').style.display = (isSignup || isForgot) ? 'block' : 'none';
    const titles = {
        loginPane: ['Sign in to your account', 'Welcome back! Enter your details below to continue.'],
        signupPane: ['Create your account', 'Join CHITRO MART BD for fast checkout & live order tracking.'],
        forgotPane: ['Reset your password', 'Verify your email address with a 6-digit OTP code.'],
        googlePhonePane: ['One last step!', 'Add your mobile number for delivery & order tracking.']
    };
    const t = titles[pId] || titles.loginPane;
    if ($('authMainTitle')) $('authMainTitle').textContent = t[0];
    if ($('authMainSub')) $('authMainSub').textContent = t[1];
    if (typeof applyPasswordToggles === 'function') setTimeout(applyPasswordToggles, 50);
}

function finishAuthSuccess() {
    updateStoreAccessUI();
    closeAllOverlays();
    if (typeof pendingAfterAuth === 'function') {
        const fn = pendingAfterAuth; pendingAfterAuth = null;
        setTimeout(fn, 120);
    }
}

/* 3. Database User Lookup & Login */
async function findUserByPhoneOrEmail(identifier) {
    const idClean = identifier.trim();
    if (/^01[0-9]{9}$/.test(idClean)) {
        const r = await fetch(`${FB_URL}/users/${idClean}.json`, { cache: 'no-store' });
        return await r.json();
    }
    const r = await fetch(`${FB_URL}/users.json`, { cache: 'no-store' });
    const all = await r.json();
    return all ? (Object.values(all).find(u => u && ((u.email && u.email.toLowerCase() === idClean.toLowerCase()) || u.phone === idClean)) || null) : null;
}

async function handleSignIn(e) {
    e.preventDefault();
    const err = $('loginErr'); err.style.display = 'none';
    try {
        const found = await findUserByPhoneOrEmail($('loginIdentifier').value.trim());
        if (!found) { err.textContent = 'এই নম্বর বা Email-এ কোনো অ্যাকাউন্ট পাওয়া যায়নি!'; err.style.display = 'block'; return; }
        if (found.status === 'blocked') { err.textContent = 'আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে! Live Chat বা WhatsApp-এ যোগাযোগ করুন।'; err.style.display = 'block'; return; }
        if (found.pass !== $('loginPass').value) { err.textContent = 'ভুল পাসওয়ার্ড!'; err.style.display = 'block'; return; }
        const rem = $('rememberMeChk') ? $('rememberMeChk').checked : true;
        savePersistentUser({
            name: found.name, phone: found.phone, email: found.email || '', photo: found.photo || '',
            createdAt: found.createdAt || '', createdAtTs: found.createdAtTs || '',
            gender: found.gender || '', dob: found.dob || '', altPhone: found.altPhone || '',
            prefSize: found.prefSize || '', delNote: found.delNote || '', prefPay: found.prefPay || 'COD',
            notifOrder: found.notifOrder !== false, notifOffer: found.notifOffer !== false,
            authProvider: found.authProvider || 'password', updatedAt: found.updatedAt || '',
            savedAddress: found.savedAddress || null
        }, rem);
        e.target.reset();
        showToast(`স্বাগতম, ${found.name}!`);
        finishAuthSuccess();
    } catch (ex) { err.textContent = 'নেটওয়ার্ক সমস্যা!'; err.style.display = 'block'; }
}

/* 4. Strict Email OTP Sign Up + BD 7-SIM Validation */
function setSignupFieldsLocked(locked) {
    ['regName', 'regPhone', 'regEmail', 'regPass', 'regPass2'].forEach(id => {
        const el = $(id); if (!el) return;
        el.readOnly = locked;
        el.classList.toggle('cm-locked-field', locked);
    });
}

function startSignupResendCooldown(sec = 60) {
    clearInterval(signupResendTimer);
    const btn = $('cmRegResendBtn'); if (!btn) return;
    let rem = sec; btn.disabled = true; btn.textContent = `আবার পাঠান (${rem}s)`;
    signupResendTimer = setInterval(() => {
        rem--;
        if (rem <= 0) { clearInterval(signupResendTimer); btn.disabled = false; btn.textContent = 'আবার কোড পাঠান'; }
        else btn.textContent = `আবার পাঠান (${rem}s)`;
    }, 1000);
}

function resetSignupOtpFlow() {
    signupOtpStepActive = false;
    clearInterval(signupResendTimer);
    setSignupFieldsLocked(false);
    if ($('cmRegOtpBox')) $('cmRegOtpBox').classList.remove('show');
    if ($('regOtpInput')) $('regOtpInput').value = '';
    if ($('signupErr')) $('signupErr').style.display = 'none';
    const btn = $('regSubmitBtn');
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-envelope-circle-check"></i> Email-এ OTP পাঠিয়ে অ্যাকাউন্ট খুলুন'; }
}

async function sendSignupOtpCore() {
    const err = $('signupErr'); err.style.display = 'none';
    const name = $('regName').value.trim();
    const phoneCheck = validateBdRealPhone($('regPhone').value);
    const emailCheck = validateRealEmail($('regEmail').value);
    const pass = $('regPass').value, pass2 = $('regPass2').value;

    if (name.length < 2) { err.textContent = 'আপনার সঠিক পূর্ণ নাম লিখুন!'; err.style.display = 'block'; return false; }
    if (!phoneCheck.ok) { err.textContent = phoneCheck.msg; err.style.display = 'block'; $('regPhone').focus(); return false; }
    if (!emailCheck.ok) { err.textContent = emailCheck.msg; err.style.display = 'block'; $('regEmail').focus(); return false; }
    if (pass.length < 4) { err.textContent = 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে!'; err.style.display = 'block'; return false; }
    if (pass !== pass2) { err.textContent = 'দুইটি পাসওয়ার্ড মেলেনি!'; err.style.display = 'block'; return false; }

    const phone = phoneCheck.phone, email = emailCheck.email, eKey = safeEmailKey(email);
    const rlKey = 'cm_reg_rl_' + eKey;
    let rl = {};
    try { rl = JSON.parse(localStorage.getItem(rlKey) || '{}'); } catch (e) {}
    if (rl.lockedUntil && Date.now() < rl.lockedUntil) {
        const m = Math.ceil((rl.lockedUntil - Date.now()) / 60000);
        err.textContent = `অল্প সময়ে অনেকবার কোড পাঠানো হয়েছে! নিরাপত্তার জন্য ${m} মিনিট পর চেষ্টা করুন।`;
        err.style.display = 'block'; return false;
    }

    const btn = $('regSubmitBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> যাচাই ও ইমেইলে OTP পাঠানো হচ্ছে...'; }

    try {
        const allUsers = (await (await fetch(`${FB_URL}/users.json?t=${Date.now()}`, { cache: 'no-store' })).json()) || {};
        if (allUsers[phone]) { err.textContent = 'এই মোবাইল নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে! Login করুন।'; err.style.display = 'block'; return false; }
        if (Object.values(allUsers).some(u => u && u.email && u.email.toLowerCase() === email)) {
            err.textContent = 'এই Email দিয়ে আগেই অ্যাকাউন্ট খোলা আছে! Login করুন।'; err.style.display = 'block'; return false;
        }

        const s = getSettings();
        if (!s.emailjsPublicKey || !s.emailjsServiceId || !s.emailjsTemplateId) {
            err.textContent = 'এই মুহূর্তে Email OTP সার্ভিস চালু নেই! Admin Panel থেকে EmailJS সেটআপ চেক করুন।';
            err.style.display = 'block'; return false;
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        await fetch(`${FB_URL}/signupOtps/${eKey}.json`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, phone, name, code: otp, expiresAt: Date.now() + 5 * 60 * 1000, wrongTries: 0 })
        });

        const ej = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: s.emailjsServiceId.trim(), template_id: s.emailjsTemplateId.trim(), user_id: s.emailjsPublicKey.trim(),
                template_params: { to_email: email, to_name: name, otp_code: otp, app_name: s.brand || 'CHITRO MART BD' }
            })
        });

        if (!ej.ok) {
            await fetch(`${FB_URL}/signupOtps/${eKey}.json`, { method: 'DELETE' }).catch(() => {});
            err.textContent = 'Email-এ OTP কোড পাঠানো যায়নি! আপনার Email ঠিকানা সঠিক কি না দেখে আবার চেষ্টা করুন।';
            err.style.display = 'block'; return false;
        }

        const nextCnt = (rl.windowEnd && Date.now() < rl.windowEnd) ? (Number(rl.cnt || 0) + 1) : 1;
        localStorage.setItem(rlKey, JSON.stringify({
            cnt: nextCnt,
            windowEnd: rl.windowEnd && Date.now() < rl.windowEnd ? rl.windowEnd : (Date.now() + 10 * 60 * 1000),
            lockedUntil: nextCnt >= 3 ? (Date.now() + 10 * 60 * 1000) : 0
        }));

        signupOtpStepActive = true;
        setSignupFieldsLocked(true);
        $('cmRegOtpNotice').innerHTML = `<i class="fa-solid fa-envelope-circle-check"></i> আপনার <b>${esc(email)}</b> ঠিকানায় ৬-ডিজিটের OTP পাঠানো হয়েছে! (মেয়াদ ৫ মিনিট)`;
        $('cmRegOtpBox').classList.add('show');
        if (btn) btn.innerHTML = '<i class="fa-solid fa-check-circle"></i> OTP যাচাই করে অ্যাকাউন্ট তৈরি করুন';
        startSignupResendCooldown(60);
        setTimeout(() => $('regOtpInput')?.focus(), 100);
        showToast('আপনার Email-এ OTP কোড পাঠানো হয়েছে!');
        return true;
    } catch (ex) {
        err.textContent = 'নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন।'; err.style.display = 'block'; return false;
    } finally {
        if (btn) btn.disabled = false;
        if (!signupOtpStepActive && btn) btn.innerHTML = '<i class="fa-solid fa-envelope-circle-check"></i> Email-এ OTP পাঠিয়ে অ্যাকাউন্ট খুলুন';
    }
}

async function resendSignupEmailOtp() {
    const rBtn = $('cmRegResendBtn');
    if (rBtn && rBtn.disabled) return;
    await sendSignupOtpCore();
}

async function handleSignUp(e) {
    e.preventDefault();
    if (!signupOtpStepActive) { await sendSignupOtpCore(); return; }

    const err = $('signupErr'); err.style.display = 'none';
    const name = $('regName').value.trim(), phone = $('regPhone').value.trim();
    const email = $('regEmail').value.trim().toLowerCase(), pass = $('regPass').value;
    const otp = ($('regOtpInput')?.value || '').trim(), eKey = safeEmailKey(email);

    if (!/^\d{6}$/.test(otp)) { err.textContent = 'আপনার Email-এ পাওয়া ৬-ডিজিটের OTP কোডটি লিখুন!'; err.style.display = 'block'; $('regOtpInput')?.focus(); return; }

    const btn = $('regSubmitBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> OTP যাচাই ও অ্যাকাউন্ট তৈরি হচ্ছে...'; }

    try {
        const rec = await (await fetch(`${FB_URL}/signupOtps/${eKey}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!rec) { err.textContent = 'OTP পাওয়া যায়নি বা মেয়াদ শেষ! "আবার কোড পাঠান" চাপুন।'; err.style.display = 'block'; return; }
        if (Date.now() > Number(rec.expiresAt || 0)) { err.textContent = 'OTP কোডের মেয়াদ শেষ হয়েছে! "আবার কোড পাঠান" চাপুন।'; err.style.display = 'block'; return; }
        if (rec.code !== otp || rec.phone !== phone) {
            const tries = Number(rec.wrongTries || 0) + 1;
            if (tries >= 5) {
                await fetch(`${FB_URL}/signupOtps/${eKey}.json`, { method: 'DELETE' });
                err.textContent = '৫ বার ভুল OTP দিয়েছেন! নিরাপত্তার জন্য কোড বাতিল হয়েছে, নতুন করে কোড নিন।';
            } else {
                await fetch(`${FB_URL}/signupOtps/${eKey}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wrongTries: tries }) });
                err.textContent = `ভুল OTP কোড! আপনার Email ইনবক্স/Spam ফোল্ডার ভালোভাবে চেক করুন (${tries}/৫)।`;
            }
            err.style.display = 'block'; return;
        }

        const existPhone = await (await fetch(`${FB_URL}/users/${phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (existPhone) { err.textContent = 'এই নম্বরটি দিয়ে আগেই অ্যাকাউন্ট খোলা হয়ে গেছে!'; err.style.display = 'block'; return; }

        const nowTs = Date.now(), createdAt = new Date(nowTs).toLocaleDateString('bn-BD');
        await fetch(`${FB_URL}/users/${phone}.json`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, email, pass, emailVerified: true, status: 'active', createdAt, createdAtTs: nowTs })
        });
        await fetch(`${FB_URL}/signupOtps/${eKey}.json`, { method: 'DELETE' }).catch(() => {});

        savePersistentUser({ name, phone, email, createdAt, createdAtTs: nowTs, savedAddress: null }, true);
        e.target.reset();
        resetSignupOtpFlow();
        showToast(`অভিনন্দন ${name}! Email ভেরিফিকেশনসহ অ্যাকাউন্ট তৈরি হয়েছে।`);
        finishAuthSuccess();
    } catch (ex) {
        err.textContent = 'নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন।'; err.style.display = 'block';
    } finally {
        if (btn) {
            btn.disabled = false;
            if (signupOtpStepActive) btn.innerHTML = '<i class="fa-solid fa-check-circle"></i> OTP যাচাই করে অ্যাকাউন্ট তৈরি করুন';
        }
    }
}

/* 5. Continue with Google (GIS OAuth2 + Strict BD 7-SIM) */
function startGoogleSignIn() {
    const cid = (getSettings().googleClientId || DEFAULT_GOOGLE_CLIENT_ID || '').trim();
    const activeErr = $('signupPane')?.classList.contains('active') ? $('signupErr') : $('loginErr');
    if (activeErr) activeErr.style.display = 'none';
    if (!cid) {
        if (activeErr) { activeErr.innerHTML = 'Google Sign-In এখনো চালু করা হয়নি! Google Cloud OAuth Client ID সেট করুন।'; activeErr.style.display = 'block'; }
        else showToast('Google Client ID সেট করা নেই!');
        return;
    }
    if (!window.google || !google.accounts || !google.accounts.oauth2) {
        showToast('Google সার্ভিস লোড হচ্ছে, ২ সেকেন্ড পর আবার ক্লিক করুন!'); return;
    }
    const btn = $('btnGoogleAuth');
    if (btn) { btn.disabled = true; btn.querySelector('span').textContent = 'Google-এ কানেক্ট হচ্ছে...'; }
    try {
        const client = google.accounts.oauth2.initTokenClient({
            client_id: cid, scope: 'openid email profile',
            callback: async tokenRes => {
                if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'Continue with Google'; }
                if (!tokenRes || tokenRes.error || !tokenRes.access_token) { showToast('Google লগইন সম্পন্ন হয়নি।'); return; }
                try {
                    const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + tokenRes.access_token } });
                    const g = await infoRes.json();
                    if (!g || !g.email) { showToast('Google থেকে ইমেইল পাওয়া যায়নি!'); return; }
                    const email = g.email.trim().toLowerCase();
                    const found = await findUserByPhoneOrEmail(email);
                    if (found) {
                        if (found.status === 'blocked') {
                            if (activeErr) { activeErr.textContent = 'আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে!'; activeErr.style.display = 'block'; }
                            return;
                        }
                        savePersistentUser({
                            name: found.name || g.name, phone: found.phone, email, photo: g.picture || found.photo || '',
                            createdAt: found.createdAt || '', createdAtTs: found.createdAtTs || '',
                            savedAddress: found.savedAddress || null
                        }, true);
                        showToast(`স্বাগতম, ${found.name || g.name}!`);
                        finishAuthSuccess();
                    } else {
                        pendingGoogleUser = { name: g.name || email.split('@')[0], email, photo: g.picture || '', sub: g.sub || '' };
                        if ($('gUserAvatar')) $('gUserAvatar').src = pendingGoogleUser.photo || buildLogoPngDataUrl('CM', '#0ea646', 96);
                        if ($('gUserName')) $('gUserName').textContent = pendingGoogleUser.name;
                        if ($('gUserEmail')) $('gUserEmail').textContent = pendingGoogleUser.email;
                        if ($('gPhoneErr')) $('gPhoneErr').style.display = 'none';
                        switchAuthTab('googlePhonePane');
                    }
                } catch (ex) { showToast('Google তথ্য যাচাইয়ে সমস্যা হয়েছে!'); }
            }
        });
        client.requestAccessToken();
    } catch (err) {
        if (btn) { btn.disabled = false; btn.querySelector('span').textContent = 'Continue with Google'; }
        showToast('Google Sign-In শুরু করা যায়নি!');
    }
}

async function completeGoogleSignup(e) {
    e.preventDefault();
    const err = $('gPhoneErr'); if (err) err.style.display = 'none';
    if (!pendingGoogleUser) return switchAuthTab('loginPane', $('tabBtnLogin'));
    const chk = validateBdRealPhone($('gUserPhoneInput')?.value);
    if (!chk.ok) { err.textContent = chk.msg; err.style.display = 'block'; $('gUserPhoneInput')?.focus(); return; }
    const phone = chk.phone;
    try {
        const existing = await (await fetch(`${FB_URL}/users/${phone}.json`, { cache: 'no-store' })).json();
        if (existing) {
            if (existing.status === 'blocked') { err.textContent = 'এই নম্বরটি ব্লক করা আছে!'; err.style.display = 'block'; return; }
            if (existing.email && existing.email.toLowerCase() !== pendingGoogleUser.email) {
                err.textContent = 'এই নম্বরটি অন্য একটি অ্যাকাউন্টে ব্যবহৃত! নিজের নম্বর দিন বা Login করুন।'; err.style.display = 'block'; return;
            }
            await fetch(`${FB_URL}/users/${phone}.json`, {
                method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: pendingGoogleUser.email, photo: pendingGoogleUser.photo, authProvider: 'google' })
            });
            savePersistentUser({
                name: existing.name || pendingGoogleUser.name, phone, email: pendingGoogleUser.email,
                photo: pendingGoogleUser.photo, createdAt: existing.createdAt || '', createdAtTs: existing.createdAtTs || '',
                savedAddress: existing.savedAddress || null
            }, true);
        } else {
            const randPass = 'G_' + Math.random().toString(36).slice(2, 10), nowTs = Date.now(), createdAt = new Date(nowTs).toLocaleDateString('bn-BD');
            await fetch(`${FB_URL}/users/${phone}.json`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: pendingGoogleUser.name, phone, email: pendingGoogleUser.email, photo: pendingGoogleUser.photo, pass: randPass, authProvider: 'google', status: 'active', createdAt, createdAtTs: nowTs })
            });
            savePersistentUser({ name: pendingGoogleUser.name, phone, email: pendingGoogleUser.email, photo: pendingGoogleUser.photo, createdAt, createdAtTs: nowTs, savedAddress: null }, true);
        }
        pendingGoogleUser = null; e.target.reset();
        showToast(`স্বাগতম ${currentUser.name}! অ্যাকাউন্ট তৈরি হয়েছে।`);
        finishAuthSuccess();
    } catch (ex) { err.textContent = 'নেটওয়ার্ক সমস্যা! আবার চেষ্টা করুন।'; err.style.display = 'block'; }
}
function cancelGooglePhoneStep() { pendingGoogleUser = null; switchAuthTab('loginPane', $('tabBtnLogin')); }

/* 6. Forgot Password via Email OTP */
function showOtpCooldown(until) {
    clearInterval(otpLockTimer);
    const err = $('forgotErr'), btn = $('fpSendBtn');
    const tick = () => {
        const rem = Math.ceil((until - Date.now()) / 1000);
        if (rem <= 0) { clearInterval(otpLockTimer); err.style.display = 'none'; if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-envelope"></i> Email-এ রিসেট কোড পাঠান'; } return; }
        const m = Math.floor(rem / 60), s = rem % 60;
        err.textContent = `আপনি পরপর ২ বার কোড পাঠিয়েছেন! নিরাপত্তার জন্য ${m} মিনিট ${String(s).padStart(2, '0')} সেকেন্ড অপেক্ষা করুন।`;
        err.style.display = 'block';
        if (btn) { btn.disabled = true; btn.innerHTML = `<i class="fa-solid fa-clock"></i> অপেক্ষা করুন (${m}:${String(s).padStart(2, '0')})`; }
    };
    tick(); otpLockTimer = setInterval(tick, 1000);
}
function resetForgotUI() {
    $('forgotStep1').style.display = 'block'; $('forgotStep2').style.display = 'none';
    $('forgotErr').style.display = 'none'; $('forgotOk').style.display = 'none';
    const lk = pendingResetPhone ? Number(localStorage.getItem('cm_otp_lock_' + pendingResetPhone) || 0) : 0;
    if (lk > Date.now()) showOtpCooldown(lk);
}
async function requestEmailOtp(e) {
    e.preventDefault(); const err = $('forgotErr'), ok = $('forgotOk'), btn = $('fpSendBtn');
    err.style.display = 'none'; ok.style.display = 'none'; let isLocked = false;
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> পাঠানো হচ্ছে...';
    try {
        const user = await findUserByPhoneOrEmail($('fpIdentifier').value.trim());
        if (!user) { err.textContent = 'এই Email বা মোবাইল নম্বরে কোনো অ্যাকাউন্ট নেই!'; err.style.display = 'block'; return; }
        if (!user.email) { err.textContent = 'এই অ্যাকাউন্টে Email যোগ করা নেই। Live Chat বা WhatsApp-এ যোগাযোগ করুন।'; err.style.display = 'block'; return; }
        const existing = await (await fetch(`${FB_URL}/resetRequests/${user.phone}.json`, { cache: 'no-store' })).json();
        const localLock = Number(localStorage.getItem('cm_otp_lock_' + user.phone) || 0);
        const activeLock = Math.max(Number(existing?.lockedUntil || 0), localLock);
        if (activeLock > Date.now()) { isLocked = true; pendingResetPhone = user.phone; showOtpCooldown(activeLock); return; }

        const prevAttempts = (existing && (!existing.lockedUntil || Date.now() > existing.lockedUntil)) ? Number(existing.attempts || 0) : 0;
        const newAttempts = (existing && existing.lockedUntil && Date.now() > existing.lockedUntil) ? 1 : (prevAttempts + 1);
        const newLock = newAttempts >= 2 ? (Date.now() + 5 * 60 * 1000) : 0;
        if (newLock > 0) localStorage.setItem('cm_otp_lock_' + user.phone, String(newLock));
        else localStorage.removeItem('cm_otp_lock_' + user.phone);

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        await fetch(`${FB_URL}/resetRequests/${user.phone}.json`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: user.phone, name: user.name, email: user.email, code: otp, expiresAt: Date.now() + 180000, attempts: newAttempts, lockedUntil: newLock, createdAt: new Date().toLocaleString('bn-BD') })
        });
        pendingResetPhone = user.phone;
        const s = getSettings(); let sentDirect = false;
        if (s.emailjsPublicKey && s.emailjsServiceId && s.emailjsTemplateId) {
            const ej = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ service_id: s.emailjsServiceId.trim(), template_id: s.emailjsTemplateId.trim(), user_id: s.emailjsPublicKey.trim(), template_params: { to_email: user.email, to_name: user.name, otp_code: otp, app_name: s.brand || 'CHITRO MART BD' } })
            });
            if (ej.ok) sentDirect = true;
        }
        if (!sentDirect) { err.textContent = 'এই মুহূর্তে Email-এ কোড পাঠানো যাচ্ছে না! একটু পর আবার চেষ্টা করুন অথবা Live Chat / WhatsApp-এ যোগাযোগ করুন।'; err.style.display = 'block'; return; }
        $('forgotStep1').style.display = 'none'; $('forgotStep2').style.display = 'block';
        ok.textContent = `আপনার ${user.email} ঠিকানায় ৬-ডিজিটের OTP কোড পাঠানো হয়েছে! (${newAttempts}/২ বার ব্যবহৃত)`;
        ok.style.display = 'block';
        if (typeof applyPasswordToggles === 'function') setTimeout(applyPasswordToggles, 50);
    } catch (ex) { err.textContent = 'কোড পাঠাতে সমস্যা হয়েছে!'; err.style.display = 'block'; }
    finally { if (!isLocked) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-envelope"></i> Email-এ রিসেট কোড পাঠান'; } }
}
async function verifyOtpAndResetPass(e) {
    e.preventDefault(); const err = $('forgotErr'); err.style.display = 'none';
    const code = $('fpOtpInput').value.trim(), newPass = $('fpNewPass').value;
    if (newPass.length < 4) { err.textContent = 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের দিন!'; err.style.display = 'block'; return; }
    try {
        const req = await (await fetch(`${FB_URL}/resetRequests/${pendingResetPhone}.json`, { cache: 'no-store' })).json();
        if (!req || req.code !== code) { err.textContent = 'ভুল OTP কোড!'; err.style.display = 'block'; return; }
        if (Date.now() > req.expiresAt) { err.textContent = 'কোডের মেয়াদ শেষ! আবার নতুন কোড নিন।'; err.style.display = 'block'; return; }
        await fetch(`${FB_URL}/users/${pendingResetPhone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: newPass }) });
        await fetch(`${FB_URL}/resetRequests/${pendingResetPhone}.json`, { method: 'DELETE' });
        resetForgotUI(); showToast('পাসওয়ার্ড পরিবর্তন হয়েছে! এখন লগইন করুন।'); switchAuthTab('loginPane', $('tabBtnLogin'));
    } catch (ex) { err.textContent = 'নেটওয়ার্ক সমস্যা!'; err.style.display = 'block'; }
}

/* 7. Logout & Header / Mobile Auth UI Sync */
function logoutCustomer() {
    currentUser = null;
    localStorage.removeItem('chitro_user_v8');
    clearUserCookie();
    updateStoreAccessUI();
    closeAllOverlays();
    showToast('লগআউট হয়েছে');
}

function updateMobileBadges() {
    if ($('cmMobCartBadge')) $('cmMobCartBadge').textContent = cart.reduce((s, i) => s + Number(i.qty || 1), 0);
    const prods = storeData.products || [];
    const validW = prods.length ? wishlist.filter(id => prods.some(p => p.id === id)).length : wishlist.length;
    if ($('cmMobWishBadge')) $('cmMobWishBadge').textContent = validW;
}

function updateStoreAccessUI() {
    if (currentUser) {
        if ($('userLabel')) $('userLabel').textContent = currentUser.name;
        if ($('orderName') && !$('orderName').value) $('orderName').value = currentUser.name;
        if ($('orderPhone') && !$('orderPhone').value) $('orderPhone').value = currentUser.phone;
        if ($('directName') && !$('directName').value) $('directName').value = currentUser.name;
        if ($('directPhone') && !$('directPhone').value) $('directPhone').value = currentUser.phone;
        if (typeof applySavedAddressToForm === 'function') applySavedAddressToForm('cart');
    } else {
        if ($('userLabel')) $('userLabel').textContent = 'Login / Sign Up';
    }
    if ($('cartLoginHint')) $('cartLoginHint').style.display = (!currentUser && cart.length) ? 'flex' : 'none';
    updateMobileBadges();

    const accBtn = $('userLabel')?.closest('.action-item');
    if (accBtn) {
        const userIco = accBtn.querySelector('i.fa-user');
        let hdrAv = $('cmHdrAvatar');
        if (currentUser) {
            if (userIco) userIco.style.display = 'none';
            if (!hdrAv) {
                hdrAv = document.createElement('div');
                hdrAv.id = 'cmHdrAvatar';
                hdrAv.className = 'cm-hdr-avatar-wrap';
                accBtn.insertBefore(hdrAv, accBtn.firstChild);
            }
            hdrAv.innerHTML = currentUser.photo
                ? `<img src="${esc(currentUser.photo)}" alt="${esc(currentUser.name)}">`
                : esc((currentUser.name || 'U').charAt(0).toUpperCase());
        } else {
            if (hdrAv) hdrAv.remove();
            if (userIco) userIco.style.display = '';
        }
    }
    const mobTxt = $('cmMobProfTxt');
    if (mobTxt) mobTxt.textContent = currentUser ? (currentUser.name || 'Profile').split(' ')[0] : 'Login';
}
