/* =========================================================
   CHITRO MART BD — Live Chat, Password Eye, Recently Viewed & Social Proof (js/ui-extras.js)
   ========================================================= */

const RECENT_KEY = "cm_recent_prods_v8";

/* 1. Live Chat Support (Verified Logged-In Users Only) */
function getChatId() {
    if (currentUser) return 'u_' + currentUser.phone;
    let gid = localStorage.getItem('chitro_guest_chat_id');
    if (!gid) {
        gid = 'g_' + Math.floor(100000 + Math.random() * 900000);
        localStorage.setItem('chitro_guest_chat_id', gid);
    }
    return gid;
}

async function openCustomerChat() {
    if (!currentUser) {
        pendingAfterAuth = () => openCustomerChat();
        showToast('Live Chat ব্যবহার করতে আগে Email ও মোবাইল নম্বর দিয়ে Login / Sign Up করুন!');
        openAuthTab('signupPane');
        return;
    }
    try {
        const u = await (await fetch(`${FB_URL}/users/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!u || u.status === 'blocked') {
            logoutCustomer();
            showToast('আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে!');
            return;
        }
    } catch (e) {}

    if ($('chatGuestInit')) $('chatGuestInit').style.display = 'none';
    openModal('liveChatModal');
    await fetchCustomerChatMessages();
    clearInterval(chatPollTimer);
    chatPollTimer = setInterval(fetchCustomerChatMessages, 3500);
}

async function fetchCustomerChatMessages() {
    try {
        const data = await (await fetch(`${FB_URL}/chats/${getChatId()}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        const box = $('custChatMessages'); if (!box) return;
        if (!data || !data.messages) {
            box.innerHTML = '<p style="text-align:center;color:var(--muted);font-size:12px;margin:auto">অ্যাডমিনের সাথে সরাসরি কথা বলুন! নিচে মেসেজ লিখুন।</p>';
            return;
        }
        box.innerHTML = Object.values(data.messages).map(m => `<div class="chat-msg ${m.sender === 'admin' ? 'adm' : 'cust'}">${esc(m.text)}<small>${esc(m.time)}</small></div>`).join('');
        box.scrollTop = box.scrollHeight;
    } catch (e) {}
}

async function sendCustomerChat(e) {
    e.preventDefault();
    if (!currentUser) {
        pendingAfterAuth = () => openCustomerChat();
        showToast('আগে আপনার Email ও আসল নম্বর দিয়ে অ্যাকাউন্ট খুলুন!');
        openAuthTab('signupPane');
        return;
    }
    const chk = validateBdRealPhone(currentUser.phone);
    if (!chk.ok) { showToast(chk.msg); return; }

    try {
        const u = await (await fetch(`${FB_URL}/users/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!u || u.status === 'blocked') {
            logoutCustomer();
            showToast('আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে!');
            return;
        }
    } catch (ex) {}

    const txt = $('custChatInput').value.trim(); if (!txt) return;
    const name = currentUser.name, phone = currentUser.phone, cid = getChatId();
    const time = new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
    $('custChatInput').value = '';
    try {
        await fetch(`${FB_URL}/chats/${cid}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: cid, name, phone, lastMsg: txt, lastTime: time, unread: true }) });
        await fetch(`${FB_URL}/chats/${cid}/messages.json`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sender: 'customer', text: txt, time }) });
        await fetchCustomerChatMessages();
    } catch (ex) { showToast('মেসেজ পাঠানো যায়নি!'); }
}

/* 2. Password Show / Hide Eye Toggle */
function applyPasswordToggles() {
    document.querySelectorAll('input[type="password"], input[data-toggle-active="true"]').forEach(input => {
        if (input.dataset.hasEyeIcon === "true") return;
        input.dataset.hasEyeIcon = "true";
        const wrapper = document.createElement('div');
        wrapper.className = 'auto-pwd-wrapper';
        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);
        const eye = document.createElement('i');
        eye.className = 'fa-solid fa-eye auto-pwd-eye';
        eye.title = 'Show/Hide Password';
        eye.addEventListener('click', function (e) {
            e.preventDefault(); e.stopPropagation();
            if (input.type === 'password') { input.type = 'text'; input.dataset.toggleActive = 'true'; eye.className = 'fa-solid fa-eye-slash auto-pwd-eye'; }
            else { input.type = 'password'; eye.className = 'fa-solid fa-eye auto-pwd-eye'; }
        });
        wrapper.appendChild(eye);
    });
}

/* 3. Recently Viewed Products Strip */
function saveRecentlyViewed(p) {
    if (!p || !p.id) return;
    try {
        let list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
        if (!Array.isArray(list)) list = [];
        list = list.filter(x => x.id !== p.id);
        list.unshift({ id: p.id, name: p.name, price: p.price, oldPrice: p.oldPrice || null, image: getProductImages(p)[0] || '' });
        localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
        renderRecentlyViewed();
    } catch (e) {}
}

function renderRecentlyViewed() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch (e) {}
    if (!Array.isArray(list) || !list.length) return;

    let wrap = $('cmRecentlyViewed');
    if (!wrap) {
        wrap = document.createElement('section');
        wrap.id = 'cmRecentlyViewed';
        const footer = $('footer-section');
        if (footer && footer.parentNode) footer.parentNode.insertBefore(wrap, footer);
        else document.body.appendChild(wrap);
    }
    wrap.innerHTML = `
        <div class="cm-rv-head">
            <span>🕒 আপনি সম্প্রতি দেখেছেন</span>
            <button type="button" onclick="localStorage.removeItem('${RECENT_KEY}');document.getElementById('cmRecentlyViewed')?.remove()" style="background:none;border:none;color:#64748b;font-size:11.5px;cursor:pointer">মুছুন</button>
        </div>
        <div class="cm-rv-strip">
            ${list.map(p => `<div class="cm-rv-card" onclick="openDetailsModal('${p.id}')">
                <img src="${p.image}" alt="${esc(p.name)}">
                <div class="cm-rv-title">${esc(p.name)}</div>
                <div class="cm-rv-price">৳ ${formatPrice(p.price)} ${p.oldPrice ? `<del style="color:#94a3b8;font-size:10px;font-weight:400">৳ ${formatPrice(p.oldPrice)}</del>` : ''}</div>
            </div>`).join('')}
        </div>`;
}

/* 4. Scroll-to-Top Button */
function setupScrollToTop() {
    if ($('cmScrollTopBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'cmScrollTopBtn'; btn.type = 'button';
    btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.appendChild(btn);
    window.addEventListener('scroll', () => { btn.style.display = window.scrollY > 350 ? 'flex' : 'none'; }, { passive: true });
}

/* 5. Lightweight Social Proof (Fetches only last 6 shallow keys) */
async function startSocialProof() {
    let orders = [];
    try {
        const r = await fetch(`${FB_URL}/orders.json?shallow=true`);
        const keys = Object.keys((await r.json()) || {}).slice(-6);
        for (const k of keys) {
            const o = await (await fetch(`${FB_URL}/orders/${k}.json`)).json();
            if (o && o.status !== 'Cancelled') orders.push(o);
        }
    } catch (e) {}
    if (!orders.length) return;

    let box = $('cmSocialProof');
    if (!box) { box = document.createElement('div'); box.id = 'cmSocialProof'; document.body.appendChild(box); }
    let idx = 0;

    const showNext = () => {
        if (sessionStorage.getItem('cm_sp_muted') === '1') return;
        const o = orders[idx % orders.length]; idx++;
        const city = esc(o.area || 'বাংলাদেশ');
        const item = esc(String(o.items || 'প্রিমিয়াম পণ্য').split(',')[0].slice(0, 32));
        box.innerHTML = `
            <div style="width:34px;height:34px;border-radius:9px;background:#dcfce7;color:#15803d;display:flex;align-items:center;justify-content:center;flex-shrink:0"><i class="fa-solid fa-bag-shopping"></i></div>
            <div style="flex:1;min-width:0"><b>${city}</b> থেকে একজন ক্রেতা<br><span style="color:#0ea646;font-weight:600">${item}</span> অর্ডার করেছেন ✓</div>
            <button type="button" onclick="sessionStorage.setItem('cm_sp_muted','1');this.parentElement.remove()" style="background:none;border:none;color:#94a3b8;font-size:15px;cursor:pointer">&times;</button>`;
        box.style.display = 'flex';
        setTimeout(() => { if (box.isConnected) box.style.display = 'none'; }, 5500);
    };
    setTimeout(showNext, 4500);
    setInterval(showNext, 25000);
}

/* 6. Boot UI Extras */
window.addEventListener('DOMContentLoaded', () => {
    applyPasswordToggles();
    renderRecentlyViewed();
    setupScrollToTop();
    setTimeout(startSocialProof, 3000);
});
document.addEventListener('click', () => setTimeout(applyPasswordToggles, 150));
