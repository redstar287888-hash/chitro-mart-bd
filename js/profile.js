/* =========================================================
   CHITRO MART BD — Pro Profile Dashboard, Tracking, Invoice & OTP Security (js/profile.js)
   ========================================================= */

let cmCpOtpLockTimer = null;
let cmVerifiedReviewStars = 5;
let selectedGenderVal = '';

/* 1. Dashboard Theme Switcher (Midnight Dark / Royal Glass) */
function getSavedDashTheme() {
    return localStorage.getItem('cm_dash_theme_v1') || 'dark';
}
function applyDashTheme(mode) {
    const pm = $('profileModal'); if (!pm) return;
    const m = mode === 'glass' ? 'glass' : 'dark';
    localStorage.setItem('cm_dash_theme_v1', m);
    pm.classList.toggle('cm-theme-dark', m === 'dark');
    pm.classList.toggle('cm-theme-glass', m === 'glass');
    const tb = $('cmThemeToggleBtn');
    if (tb) {
        tb.innerHTML = m === 'dark'
            ? '<i class="fa-solid fa-sun"></i> <span>Royal Glass</span>'
            : '<i class="fa-solid fa-moon"></i> <span>Midnight Dark</span>';
    }
}
function toggleDashTheme() {
    applyDashTheme(getSavedDashTheme() === 'dark' ? 'glass' : 'dark');
}

/* 2. Join Date, Age, Gender & Profile Completion Helpers */
function parseRealJoinDate(u) {
    if (!u) return null;
    if (u.createdAtTs && !isNaN(Number(u.createdAtTs))) return new Date(Number(u.createdAtTs));
    const raw = String(u.createdAt || '').trim();
    if (!raw) return null;
    const bnMap = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    const norm = raw.replace(/[০-৯]/g, d => bnMap[d]);
    const m = norm.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (m) {
        let p1 = parseInt(m[1], 10), p2 = parseInt(m[2], 10), yr = parseInt(m[3], 10);
        let day = p1, mon = p2;
        if (p2 > 12 && p1 <= 12) { mon = p1; day = p2; }
        const d = new Date(yr, mon - 1, day);
        if (!isNaN(d.getTime())) return d;
    }
    const fb = new Date(norm);
    return isNaN(fb.getTime()) ? null : fb;
}

function formatRealJoinDate(u) {
    const d = parseRealJoinDate(u);
    if (!d) return '—';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function calcAgeYears(dobStr) {
    if (!dobStr) return null;
    const dob = new Date(dobStr); if (isNaN(dob.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age >= 0 ? age : null;
}

function updateAgePreview() {
    const age = calcAgeYears($('cmEditDob')?.value || '');
    if ($('cmAgePreview')) $('cmAgePreview').textContent = age !== null ? `(বয়স: ${age} বছর)` : '';
}

function formatNiceDate(isoDate) {
    if (!isoDate) return 'সেট করা নেই';
    const d = new Date(isoDate); if (isNaN(d.getTime())) return isoDate;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const age = calcAgeYears(isoDate);
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}${age !== null ? ` (${age} yrs)` : ''}`;
}

function selectCmGender(val) {
    selectedGenderVal = val;
    document.querySelectorAll('#cmGenderPills .cm-opt-pill').forEach(b => b.classList.toggle('active', b.dataset.val === val));
}

function getValidWishlistIds() {
    const prods = storeData.products || [];
    if (!prods.length) return wishlist;
    return wishlist.filter(id => prods.some(p => p.id === id));
}

/* 3. Sync User Profile From Firebase */
async function syncCurrentUserProfile() {
    if (!currentUser) return;
    try {
        const r = await fetch(`${FB_URL}/users/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!r.ok) return;
        const u = await r.json();
        if (!u || u.status === 'blocked') {
            currentUser = null; localStorage.removeItem('chitro_user_v8'); clearUserCookie();
            updateStoreAccessUI(); showToast('আপনার অ্যাকাউন্টটি ব্লক বা মুছে ফেলা হয়েছে!');
            return;
        }
        if (!u.createdAt && !u.createdAtTs) {
            const ts = Date.now(), bnDate = new Date(ts).toLocaleDateString('bn-BD');
            u.createdAt = bnDate; u.createdAtTs = ts;
            fetch(`${FB_URL}/users/${currentUser.phone}.json`, {
                method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ createdAt: bnDate, createdAtTs: ts })
            }).catch(() => {});
        }
        const nextU = {
            name: u.name, phone: u.phone, email: u.email || '',
            photo: u.photo || currentUser.photo || '',
            createdAt: u.createdAt || '', createdAtTs: u.createdAtTs || '',
            gender: u.gender || '', dob: u.dob || '', altPhone: u.altPhone || '',
            prefSize: u.prefSize || '', delNote: u.delNote || '',
            prefPay: u.prefPay || 'COD', notifOrder: u.notifOrder !== false,
            notifOffer: u.notifOffer !== false, authProvider: u.authProvider || 'password',
            updatedAt: u.updatedAt || '', savedAddress: u.savedAddress || null
        };
        savePersistentUser(nextU, true);
        updateStoreAccessUI();
        if ($('profileModal')?.classList.contains('active')) {
            paintDashboardUserHeader();
            updateCompletionAndExtras();
        }
    } catch (e) {}
}

/* 4. Paint Dashboard Header, Stats & Edit Fields */
function paintDashboardUserHeader() {
    if (!currentUser) return;
    const s = getSettings();
    const initial = esc((currentUser.name || 'U').charAt(0).toUpperCase());
    const avaHtml = currentUser.photo ? `<img src="${esc(currentUser.photo)}" alt="${esc(currentUser.name)}">` : initial;

    ['cmSideAvatar', 'cmDetAvatar', 'cmEditAvatar'].forEach(id => { if ($(id)) $(id).innerHTML = avaHtml; });
    if ($('cmSideName')) $('cmSideName').textContent = currentUser.name || 'Customer';
    if ($('cmSideEmail')) $('cmSideEmail').textContent = currentUser.email || currentUser.phone;
    if ($('cmWbName')) $('cmWbName').textContent = currentUser.name || 'Customer';
    if ($('cmWbBrand')) $('cmWbBrand').textContent = s.brand || 'CHITRO MART BD';
    if ($('cmThanksBrand')) $('cmThanksBrand').textContent = s.brand || 'CHITRO MART BD';

    if ($('cmDetName')) $('cmDetName').textContent = currentUser.name || '—';
    if ($('cmDetEmail')) $('cmDetEmail').textContent = currentUser.email || 'যুক্ত করা হয়নি';
    if ($('cmDetPhone')) $('cmDetPhone').textContent = currentUser.phone || '—';

    const sa = currentUser.savedAddress;
    if ($('cmDetLoc')) {
        $('cmDetLoc').textContent = (sa && sa.dist) ? `${sa.thana ? sa.thana + ', ' : ''}${sa.dist}, Bangladesh` : 'ঠিকানা সেট করা নেই';
    }
    const joinFormatted = formatRealJoinDate(currentUser);
    if ($('cmStatSince')) $('cmStatSince').textContent = joinFormatted;
    if ($('cmDetSince')) $('cmDetSince').textContent = joinFormatted;
    if ($('cmStatWish')) $('cmStatWish').textContent = getValidWishlistIds().length;
    if ($('editProfName')) $('editProfName').value = currentUser.name || '';
}

function updateCompletionAndExtras() {
    if (!currentUser) return;
    const checks = [
        { ok: !!currentUser.name, label: 'নাম' },
        { ok: !!currentUser.email, label: 'Gmail' },
        { ok: !!currentUser.photo, label: 'প্রোফাইল ছবি' },
        { ok: !!currentUser.gender, label: 'Gender' },
        { ok: !!currentUser.dob, label: 'জন্ম তারিখ' },
        { ok: !!(currentUser.savedAddress && currentUser.savedAddress.dist), label: 'ডেলিভারি ঠিকানা' }
    ];
    const done = checks.filter(c => c.ok).length;
    const pct = Math.round((done / checks.length) * 100);
    if ($('cmCompPct')) $('cmCompPct').textContent = pct + '%';
    if ($('cmCompFill')) $('cmCompFill').style.width = pct + '%';
    const missing = checks.filter(c => !c.ok).map(c => c.label);
    if ($('cmCompHint')) $('cmCompHint').textContent = missing.length ? `বাকি আছে: ${missing.join(', ')}` : 'অভিনন্দন! আপনার প্রোফাইল ১০০% সম্পূর্ণ।';

    if ($('cmDetGender')) $('cmDetGender').textContent = currentUser.gender || 'সেট করা নেই';
    if ($('cmDetDob')) $('cmDetDob').textContent = formatNiceDate(currentUser.dob);

    const wbText = $('profileModal')?.querySelector('.cm-wb-text');
    if (wbText) {
        let bBadge = $('cmBirthdayBadge'), isBday = false;
        if (currentUser.dob) {
            const d = new Date(currentUser.dob), now = new Date();
            if (!isNaN(d.getTime()) && d.getDate() === now.getDate() && d.getMonth() === now.getMonth()) isBday = true;
        }
        if (isBday) {
            if (!bBadge) {
                bBadge = document.createElement('div'); bBadge.id = 'cmBirthdayBadge'; bBadge.className = 'cm-bday-pill';
                bBadge.innerHTML = '<i class="fa-solid fa-cake-candles"></i> Happy Birthday! জন্মদিনের শুভেচ্ছা';
                wbText.insertBefore(bBadge, wbText.firstChild);
            }
        } else if (bBadge) bBadge.remove();
    }

    if ($('editProfName')) $('editProfName').value = currentUser.name || '';
    if ($('cmEditAltPhone')) $('cmEditAltPhone').value = currentUser.altPhone || '';
    if ($('cmEditDob')) {
        $('cmEditDob').max = new Date().toISOString().split('T')[0];
        $('cmEditDob').value = currentUser.dob || '';
        updateAgePreview();
    }
    if ($('cmEditPrefSize')) $('cmEditPrefSize').value = currentUser.prefSize || '';
    if ($('cmEditDelNote')) $('cmEditDelNote').value = currentUser.delNote || '';
    selectCmGender(currentUser.gender || '');

    if ($('cmRemovePhotoBtn')) $('cmRemovePhotoBtn').style.display = currentUser.photo ? 'inline-flex' : 'none';
    if ($('cmEmOldWrap')) $('cmEmOldWrap').style.display = currentUser.email ? 'block' : 'none';
    if ($('cmCurPhoneBadge')) $('cmCurPhoneBadge').textContent = currentUser.phone || '—';

    if ($('cmPrefPaySelect')) $('cmPrefPaySelect').value = currentUser.prefPay || 'COD';
    if ($('cmPrefNotifOrd')) $('cmPrefNotifOrd').checked = currentUser.notifOrder !== false;
    if ($('cmPrefNotifOff')) $('cmPrefNotifOff').checked = currentUser.notifOffer !== false;
    if ($('cmSecProvider')) $('cmSecProvider').textContent = currentUser.authProvider === 'google' ? 'Google Account' : 'Mobile & Password';
    if ($('cmSecUpdated')) $('cmSecUpdated').textContent = currentUser.updatedAt || 'সম্প্রতি';
}

/* 5. Open Profile Modal & Switch Tabs */
function switchDashTab(tabId, btnEl) {
    document.querySelectorAll('.cm-dash-pane').forEach(p => p.classList.remove('active'));
    if ($(tabId)) $(tabId).classList.add('active');
    document.querySelectorAll('.cm-nav-item').forEach(n => n.classList.remove('active'));
    const targetBtn = btnEl || document.querySelector(`.cm-nav-item[data-tab="${tabId}"]`);
    if (targetBtn) targetBtn.classList.add('active');

    if (tabId === 'cmTabWishlist') renderDashboardWishlist();
    if (tabId === 'cmTabTracking') renderDashTrackingQuickChips();
    if (tabId === 'cmTabEdit' || tabId === 'cmTabOverview') updateCompletionAndExtras();
    if (tabId === 'cmTabAddress') { if ($('cmAdErr')) $('cmAdErr').style.display = 'none'; if ($('cmAdOk')) $('cmAdOk').style.display = 'none'; }
    if (tabId === 'cmTabPassword') { resetProfilePassForm(); if (typeof applyPasswordToggles === 'function') setTimeout(applyPasswordToggles, 60); }
}

async function openProfileModal() {
    if (!currentUser) return openAuthTab('loginPane');
    applyDashTheme(getSavedDashTheme());
    resetProfilePassForm();
    paintDashboardUserHeader();
    updateCompletionAndExtras();

    populateDistSelect('addrDist');
    if (currentUser.savedAddress) {
        const sa = currentUser.savedAddress, matched = matchDistrictKey(sa.dist || '');
        if (matched) {
            $('addrDist').value = matched; onProfileDistChange();
            if (sa.thana && [...$('addrThana').options].some(o => o.value === sa.thana)) $('addrThana').value = sa.thana;
        } else { $('addrDist').value = ''; populateThanaSelect('', 'addrThana'); }
        $('addrDiv').value = (matched && BD_GEO[matched]) ? BD_GEO[matched].div : (sa.div || 'Dhaka');
        $('addrArea').value = sa.area || '';
        $('addrType').value = matched ? (INSIDE_DHAKA_DISTS.includes(matched) ? 'dhaka' : 'outside') : (sa.type || 'dhaka');
        $('addrFull').value = sa.full || '';
    } else {
        $('addrDist').value = ''; populateThanaSelect('', 'addrThana'); $('addrArea').value = ''; $('addrFull').value = '';
    }

    switchDashTab('cmTabOverview');
    openModal('profileModal');
    if (typeof applyPasswordToggles === 'function') setTimeout(applyPasswordToggles, 80);

    await syncCurrentUserProfile();
    await loadCustomerOrders(false);

    clearInterval(cmLivePollTimer);
    cmLivePollTimer = setInterval(() => {
        if ($('profileModal')?.classList.contains('active')) loadCustomerOrders(true);
        else clearInterval(cmLivePollTimer);
    }, 12000);
}

function closeCmSubModal(id) {
    if ($(id)) $(id).classList.remove('active');
    if ($('profileModal')?.classList.contains('active')) $('overlay').classList.add('active');
    else $('overlay').classList.remove('active');
}

/* 6. Profile Photo Upload & Remove */
function handleProfilePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;
    if (!file.type.startsWith('image/')) return showToast('দয়া করে একটি সঠিক ছবি (JPG/PNG) সিলেক্ট করুন!');
    showToast('প্রোফাইল ছবি আপলোড হচ্ছে...');
    const reader = new FileReader();
    reader.onload = function (ev) {
        const img = new Image();
        img.onload = async function () {
            const size = 240, cv = document.createElement('canvas');
            cv.width = size; cv.height = size;
            const ctx = cv.getContext('2d'), minSide = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, size, size);
            const dataUrl = cv.toDataURL('image/jpeg', 0.82);
            try {
                const res = await fetch(`${FB_URL}/users/${currentUser.phone}.json`, {
                    method: 'PATCH', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ photo: dataUrl })
                });
                if (!res.ok) throw new Error('Save failed');
                currentUser.photo = dataUrl;
                savePersistentUser(currentUser, true);
                paintDashboardUserHeader();
                updateCompletionAndExtras();
                updateStoreAccessUI();
                showToast('প্রোফাইল ছবি সফলভাবে আপডেট হয়েছে!');
            } catch (err) { showToast('ছবি সেভ করা যায়নি! আবার চেষ্টা করুন।'); }
        };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
}

async function removeProfilePhoto() {
    if (!currentUser || !currentUser.photo) return;
    if (!confirm('আপনি কি প্রোফাইল ছবি রিমুভ করতে চান?')) return;
    try {
        await fetch(`${FB_URL}/users/${currentUser.phone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ photo: '' }) });
        currentUser.photo = '';
        savePersistentUser(currentUser, true);
        updateStoreAccessUI();
        paintDashboardUserHeader();
        updateCompletionAndExtras();
        showToast('প্রোফাইল ছবি রিমুভ করা হয়েছে।');
    } catch (e) { showToast('সমস্যা হয়েছে! আবার চেষ্টা করুন।'); }
}

/* 7. Orders, Stats, Invoice, Cancel & Verified Reviews */
function getDefaultLocationText(st) {
    return {
        'Pending': 'অর্ডার গ্রহণ করা হয়েছে (ভেরিফিকেশন চলছে)',
        'Confirmed': 'আমাদের ওয়্যারহাউজে প্যাকিং হচ্ছে',
        'Shipped': 'কুরিয়ার হাবে পাঠানো হয়েছে',
        'Out for Delivery': 'ডেলিভারি ম্যান আপনার এলাকার পথে আছে',
        'Delivered': 'সফলভাবে ডেলিভারি সম্পন্ন হয়েছে',
        'Cancelled': 'অর্ডারটি বাতিল করা হয়েছে'
    }[st] || 'প্রসেসিং চলছে';
}

async function loadCustomerOrders(silent = false) {
    if (!currentUser) return;
    if (!silent && $('profOrdersList')) $('profOrdersList').innerHTML = '<p style="text-align:center;color:#64748b;padding:24px;font-size:13px">অর্ডার লোড হচ্ছে...</p>';
    try {
        const all = (await (await fetch(`${FB_URL}/orders.json?t=${Date.now()}`, { cache: 'no-store' })).json()) || {};
        myOrders = Object.values(all).filter(o => o.customerPhone === currentUser.phone).reverse();

        const validSpent = myOrders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + (Number(o.total) || 0), 0);
        const delCount = myOrders.filter(o => o.status === 'Delivered').length;

        if ($('cmStatOrders')) $('cmStatOrders').textContent = myOrders.length;
        if ($('cmStatWish')) $('cmStatWish').textContent = getValidWishlistIds().length;
        if ($('cmStatSpent')) $('cmStatSpent').textContent = '৳ ' + formatPrice(validSpent);
        if ($('cmTierPill')) {
            $('cmTierPill').innerHTML = delCount >= 3
                ? `<i class="fa-solid fa-crown" style="color:#fbbf24"></i> Premium Member`
                : `<i class="fa-solid fa-crown" style="color:#fbbf24"></i> Verified Member`;
        }
        if ($('cntAll')) $('cntAll').textContent = myOrders.length;
        if ($('cntPen')) $('cntPen').textContent = myOrders.filter(o => o.status === 'Pending').length;
        if ($('cntCon')) $('cntCon').textContent = myOrders.filter(o => o.status === 'Confirmed').length;
        if ($('cntShp')) $('cntShp').textContent = myOrders.filter(o => o.status === 'Shipped' || o.status === 'Out for Delivery').length;
        if ($('cntDel')) $('cntDel').textContent = delCount;
        if ($('cntCan')) $('cntCan').textContent = myOrders.filter(o => o.status === 'Cancelled').length;

        renderRecentOrdersBox();
        renderProfileOrders();
        if ($('cmTabTracking')?.classList.contains('active')) renderDashTrackingQuickChips();
    } catch (e) {
        if (!silent && $('profOrdersList')) $('profOrdersList').innerHTML = '<p style="text-align:center;color:#dc2626;padding:20px">অর্ডার লোড করা যায়নি!</p>';
    }
}

function renderRecentOrdersBox() {
    const box = $('cmRecentOrdersBox'); if (!box) return;
    if (!myOrders.length) {
        box.innerHTML = `<div style="text-align:center;padding:20px 10px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:12px">
            <i class="fa-solid fa-bag-shopping" style="font-size:26px;color:#1d4ed8;margin-bottom:6px"></i>
            <p style="font-size:12.5px;color:#64748b;margin-bottom:8px">আপনার এখনো কোনো অর্ডার নেই</p>
            <button type="button" class="cm-btn-blue-sm" onclick="closeAllOverlays();document.getElementById('products-section').scrollIntoView({behavior:'smooth'})">শপিং শুরু করুন</button>
        </div>`;
        return;
    }
    box.innerHTML = myOrders.slice(0, 2).map(o => {
        const stCls = 'st-' + (o.status || 'Pending').replace(/\s+/g, '');
        return `<div class="cm-recent-item">
            <div class="cm-rec-left"><div class="cm-rec-bag"><i class="fa-solid fa-bag-shopping"></i></div><div class="cm-rec-meta"><h5>Order #${esc(o.orderId)}</h5><p>Placed on: ${esc(o.time || '—')}</p><p style="color:#0b3d9c;font-weight:700">৳ ${formatPrice(o.total)}</p></div></div>
            <div class="cm-rec-right"><span class="oc-status ${stCls}">${esc(o.status || 'Pending')}</span><button type="button" class="cm-btn-blue-sm" onclick="openOrderInvoice('${esc(o.orderId)}')">View Details <i class="fa-solid fa-arrow-right"></i></button></div>
        </div>`;
    }).join('');
}

function filterProfileOrders(st, el) {
    myOrderFilter = st;
    document.querySelectorAll('#cmOrderFilterBar .cm-flt-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');
    renderProfileOrders();
}

function renderProfileOrders() {
    const box = $('profOrdersList'); if (!box) return;
    if (!myOrders.length) {
        box.innerHTML = `<div style="text-align:center;padding:30px 18px;background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:14px">
            <i class="fa-solid fa-bag-shopping" style="font-size:34px;color:#1d4ed8;margin-bottom:8px"></i>
            <h4 style="color:#0f172a;margin-bottom:4px">আপনার এখনো কোনো অর্ডার নেই</h4>
            <p style="font-size:12.5px;color:#64748b;margin-bottom:14px">পণ্য অর্ডার করলে এখানে লাইভ লোকেশন, ইনভয়েস ও ট্র্যাকিং দেখতে পাবেন।</p>
            <button type="button" onclick="closeAllOverlays();document.getElementById('products-section').scrollIntoView({behavior:'smooth'})" class="cm-btn-blue-sm" style="padding:9px 18px;font-size:12.5px">শপিং শুরু করুন</button>
        </div>`;
        return;
    }
    const list = myOrderFilter === 'ALL' ? myOrders : myOrders.filter(o => myOrderFilter === 'Shipped' ? (o.status === 'Shipped' || o.status === 'Out for Delivery') : o.status === myOrderFilter);
    if (!list.length) { box.innerHTML = '<div style="text-align:center;padding:24px;color:#64748b;background:#f8fafc;border-radius:12px">এই ক্যাটাগরিতে কোনো অর্ডার নেই।</div>'; return; }

    box.innerHTML = list.map(o => {
        const st = o.status || 'Pending', stCls = 'st-' + st.replace(/\s+/g, ''), loc = o.currentLocation || getDefaultLocationText(st);
        return `<div class="order-card-cm">
            <div class="oc-head"><span><strong>#${esc(o.orderId)}</strong> <small style="color:#64748b">• ${esc(o.time || '')}</small></span><span class="oc-status ${stCls}">${esc(st)}</span></div>
            <div style="font-size:13px;font-weight:600;color:#0f172a">${esc(o.items)}</div>
            <div style="font-size:12px;color:#64748b;margin-top:3px">মোট বিল: <b style="color:#1d4ed8">৳ ${formatPrice(o.total)}</b> • ${esc(o.payment)}</div>
            <div class="oc-loc-bar"><i class="fa-solid fa-location-dot" style="color:#1d4ed8"></i><span><b>পণ্য এখন:</b> ${esc(loc)}</span></div>
            <div class="oc-foot">
                <small style="color:#64748b">${o.courier ? `Courier: <b>${esc(o.courier)}</b>` : 'CHITRO MART Delivery'} ${o.trackingCode ? `(${esc(o.trackingCode)})` : ''}</small>
                <div class="cm-ord-actions-grp">
                    <button type="button" class="cm-btn-inv" onclick="openOrderInvoice('${esc(o.orderId)}')"><i class="fa-solid fa-file-invoice"></i> Invoice</button>
                    ${st === 'Pending' ? `<button type="button" class="cm-btn-cancel" onclick="cancelCustomerOrder('${esc(o.orderId)}')"><i class="fa-solid fa-xmark"></i> Cancel</button>` : ''}
                    ${st === 'Delivered' ? `<button type="button" class="cm-btn-rev" onclick="openVerifiedReviewModal('${esc(o.orderId)}')"><i class="fa-solid fa-star"></i> Review</button>` : ''}
                    <button type="button" class="cm-btn-blue-sm" style="border-radius:50px;padding:6px 13px" onclick="trackFromDashboard('${esc(o.orderId)}')"><i class="fa-solid fa-route"></i> Track</button>
                </div>
            </div>
        </div>`;
    }).join('');
}

function openOrderInvoice(orderId) {
    const o = myOrders.find(x => x.orderId === orderId); if (!o) return;
    const s = getSettings(), st = o.status || 'Pending';
    $('cmInvoiceBody').innerHTML = `<div class="cm-inv-sheet" id="cmInvoicePrintSheet">
        <div class="cm-inv-top">
            <div><h2 style="font-size:18px;color:#0b3d9c;font-weight:800">${esc(s.brand || 'CHITRO MART BD')}</h2><p style="font-size:11.5px;color:#64748b">${esc(s.tagline || 'Shop Smart • Live Better')}</p><p style="font-size:11px;color:#475569">Support WhatsApp: ${esc(s.whatsapp || '01767068529')}</p></div>
            <div style="text-align:right"><span style="display:inline-block;background:#eff6ff;color:#1d4ed8;padding:3px 10px;border-radius:50px;font-size:11px;font-weight:800">CASH MEMO / INVOICE</span><p style="font-size:12.5px;font-weight:700;margin-top:4px">#${esc(o.orderId)}</p><p style="font-size:11px;color:#64748b">${esc(o.time || '')}</p></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12px;background:#f8fafc;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0">
            <div><b style="color:#0f172a">ক্রেতা:</b> ${esc(o.customerName)}<br><b>ফোন:</b> ${esc(o.customerPhone)}<br><b>ঠিকানা:</b> ${esc(o.address)}</div>
            <div><b>অর্ডার স্ট্যাটাস:</b> <span class="oc-status st-${st.replace(/\s+/g, '')}">${esc(st)}</span><br><b>পেমেন্ট:</b> ${esc(o.payment)}<br><b>বর্তমান অবস্থা:</b> ${esc(o.currentLocation || getDefaultLocationText(st))}</div>
        </div>
        <table class="cm-inv-table"><thead><tr><th>পণ্যের বিবরণ</th><th style="text-align:right">মূল্য</th></tr></thead><tbody>
            <tr><td>${esc(o.items)}</td><td style="text-align:right;font-weight:700">৳ ${formatPrice(o.subtotal || o.total)}</td></tr>
            ${Number(o.discount) > 0 ? `<tr><td>কুপন ছাড় (${esc(o.coupon || '')})</td><td style="text-align:right;color:#16a34a">- ৳ ${formatPrice(o.discount)}</td></tr>` : ''}
            <tr><td>ডেলিভারি চার্জ (${esc(o.area || '')})</td><td style="text-align:right">৳ ${formatPrice(o.deliveryFee || 0)}</td></tr>
            <tr style="background:#eff6ff"><td style="font-weight:800;color:#0b3d9c">সর্বমোট বিল</td><td style="text-align:right;font-weight:800;font-size:15px;color:#0b3d9c">৳ ${formatPrice(o.total)}</td></tr>
        </tbody></table>
        <p style="text-align:center;font-size:11px;color:#64748b;margin-top:6px">ধন্যবাদান্তে — ${esc(s.brand || 'CHITRO MART BD')}</p>
    </div>
    <div class="cm-no-print" style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <button type="button" class="cm-blue-submit" style="flex:1" onclick="window.print()"><i class="fa-solid fa-print"></i> Print / Save PDF</button>
        <button type="button" class="cm-pill-link" style="padding:10px 16px" onclick="closeCmSubModal('cmInvoiceModal');trackFromDashboard('${esc(o.orderId)}')"><i class="fa-solid fa-route"></i> Track Order</button>
        ${st === 'Pending' ? `<button type="button" class="cm-btn-cancel" style="padding:10px 14px" onclick="cancelCustomerOrder('${esc(o.orderId)}', true)">Cancel Order</button>` : ''}
    </div>`;
    $('overlay').classList.add('active');
    $('cmInvoiceModal').classList.add('active');
}

async function cancelCustomerOrder(orderId, closeInv = false) {
    const o = myOrders.find(x => x.orderId === orderId);
    if (!o || o.status !== 'Pending') return showToast('শুধুমাত্র Pending অর্ডার বাতিল করা যায়!');
    if (!confirm(`আপনি কি নিশ্চিতভাবে Order #${orderId} বাতিল করতে চান?`)) return;
    try {
        const nowStr = new Date().toLocaleString('bn-BD');
        const hist = Array.isArray(o.trackingHistory) ? [...o.trackingHistory] : [];
        hist.push({ status: 'Cancelled', location: 'Customer Account', note: 'ক্রেতা কর্তৃক অর্ডার বাতিল করা হয়েছে', time: nowStr });
        await fetch(`${FB_URL}/orders/${orderId}.json`, {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'Cancelled', currentLocation: 'ক্রেতা কর্তৃক অর্ডার বাতিল করা হয়েছে', trackingHistory: hist })
        });
        if (closeInv) closeCmSubModal('cmInvoiceModal');
        showToast(`অর্ডার #${orderId} বাতিল করা হয়েছে।`);
        await loadCustomerOrders(false);
    } catch (e) { showToast('অর্ডার বাতিল করতে সমস্যা হয়েছে!'); }
}

function extractOrderProducts(o) {
    const prods = storeData.products || [], found = [];
    const idMatches = [...String(o.items || '').matchAll(/ID:\s*([A-Za-z0-9_-]+)/g)].map(m => m[1]);
    idMatches.forEach(pid => { const p = prods.find(x => x.id === pid); if (p && !found.some(f => f.id === p.id)) found.push(p); });
    if (!found.length) prods.forEach(p => { if (p.name && String(o.items || '').includes(p.name) && !found.some(f => f.id === p.id)) found.push(p); });
    return found;
}
function openVerifiedReviewModal(orderId) {
    const o = myOrders.find(x => x.orderId === orderId); if (!o) return;
    const matched = extractOrderProducts(o);
    if (!matched.length) return showToast('এই অর্ডারের পণ্যটি স্টোরে আর পাওয়া যাচ্ছে না!');
    cmVerifiedReviewStars = 5;
    $('cmReviewBody').innerHTML = `<form onsubmit="submitVerifiedReview(event, '${esc(orderId)}')">
        <div class="form-group"><label>কোন পণ্যটির রিভিউ দেবেন? *</label><select id="cmRevProdSelect" required>${matched.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></div>
        <div class="form-group"><label>রেটিং দিন *</label><div class="cm-star-pick" id="cmStarPickWrap">${[1,2,3,4,5].map(n => `<i class="fa-solid fa-star active" onclick="setCmRevStars(${n})"></i>`).join('')}</div></div>
        <div class="form-group"><label>আপনার অভিজ্ঞতা লিখুন *</label><textarea id="cmRevText" rows="3" placeholder="পণ্যের কোয়ালিটি ও ডেলিভারি কেমন ছিল..." required></textarea></div>
        <button type="submit" class="cm-blue-submit" id="cmRevSubmitBtn"><i class="fa-solid fa-paper-plane"></i> রিভিউ সাবমিট করুন</button>
    </form>`;
    $('overlay').classList.add('active'); $('cmReviewModal').classList.add('active');
}
function setCmRevStars(n) { cmVerifiedReviewStars = n; document.querySelectorAll('#cmStarPickWrap i').forEach((el, idx) => el.classList.toggle('active', idx < n)); }
async function submitVerifiedReview(e, orderId) {
    e.preventDefault();
    const prodId = $('cmRevProdSelect').value, text = $('cmRevText').value.trim(), btn = $('cmRevSubmitBtn');
    if (!text) return;
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> সেভ হচ্ছে...';
    try {
        const rawProds = await (await fetch(`${FB_URL}/store/products.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        let targetKey = null, targetProd = null;
        if (Array.isArray(rawProds)) { const idx = rawProds.findIndex(p => p && p.id === prodId); if (idx !== -1) { targetKey = idx; targetProd = rawProds[idx]; } }
        else if (rawProds && typeof rawProds === 'object') { for (const [k, p] of Object.entries(rawProds)) { if (p && p.id === prodId) { targetKey = k; targetProd = p; break; } } }
        if (targetKey === null || !targetProd) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> রিভিউ সাবমিট করুন'; return showToast('পণ্যটি ডাটাবেজে পাওয়া যায়নি!'); }
        const existingRevs = Array.isArray(targetProd.reviews) ? [...targetProd.reviews] : [];
        if (existingRevs.some(rv => rv.orderId === orderId && rv.phone === currentUser.phone)) { closeCmSubModal('cmReviewModal'); return showToast('এই অর্ডার থেকে আপনি আগেই রিভিউ দিয়েছেন!'); }
        existingRevs.unshift({ name: currentUser.name, phone: currentUser.phone, orderId, stars: cmVerifiedReviewStars, text, date: formatRealJoinDate({ createdAtTs: Date.now() }) });
        await fetch(`${FB_URL}/store/products/${targetKey}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reviews: existingRevs }) });
        const localP = storeData.products.find(x => x.id === prodId);
        if (localP) localP.reviews = existingRevs;
        localStorage.setItem('chitro_store_v8', JSON.stringify(storeData));
        renderProducts(); closeCmSubModal('cmReviewModal');
        showToast('ধন্যবাদ! আপনার ভেরিফাইড রিভিউ যুক্ত হয়েছে।');
    } catch (err) {
        btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> রিভিউ সাবমিট করুন';
        showToast('রিভিউ সাবমিট করা যায়নি!');
    }
}

/* 8. Dashboard Wishlist & Live Tracking (Standalone + Dashboard) */
function renderDashboardWishlist() {
    const box = $('cmDashWishlistBox'); if (!box) return;
    const validIds = getValidWishlistIds();
    if ($('cmWishTabCnt')) $('cmWishTabCnt').textContent = validIds.length;
    if (!validIds.length) {
        box.innerHTML = `<div style="text-align:center;padding:30px;color:#64748b;background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:14px">
            <i class="fa-regular fa-heart" style="font-size:32px;color:#e11d48;margin-bottom:8px"></i>
            <p style="font-size:13px;margin-bottom:10px">আপনার Wishlist এখনো খালি</p>
            <button type="button" class="cm-btn-blue-sm" onclick="closeAllOverlays();document.getElementById('products-section').scrollIntoView({behavior:'smooth'})">পণ্য দেখুন</button>
        </div>`;
        return;
    }
    box.innerHTML = `<div class="cm-wish-grid">` + validIds.map(id => {
        const p = storeData.products.find(x => x.id === id); if (!p) return '';
        return `<div class="cm-wish-card">
            <button type="button" class="cm-wish-rm" title="Wishlist থেকে সরান" onclick="toggleWishlist('${esc(p.id)}')"><i class="fa-solid fa-trash-can"></i></button>
            <img src="${getProductImages(p)[0] || ''}" alt="${esc(p.name)}" onclick="openDetailsModal('${esc(p.id)}')">
            <h5 style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:3px;cursor:pointer" onclick="openDetailsModal('${esc(p.id)}')">${esc(p.name)}</h5>
            <p style="font-size:13.5px;font-weight:800;color:#1d4ed8;margin-bottom:8px">৳ ${formatPrice(p.price)}</p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:auto">
                <button type="button" class="btn-details" style="padding:6px;font-size:11px" onclick="addToCart('${esc(p.id)}')"><i class="fa-solid fa-cart-plus"></i> Cart</button>
                <button type="button" class="cm-btn-blue-sm" style="justify-content:center;padding:6px;font-size:11px" onclick="openOrderModal('${esc(p.id)}')">Order</button>
            </div>
        </div>`;
    }).join('') + `</div>`;
}

function buildTrackingHtml(o) {
    const steps = [
        { key: 'Pending', label: 'Placed', icon: 'fa-receipt' },
        { key: 'Confirmed', label: 'Packed', icon: 'fa-box-open' },
        { key: 'Shipped', label: 'Shipped', icon: 'fa-truck' },
        { key: 'Out for Delivery', label: 'Out Delivery', icon: 'fa-motorcycle' },
        { key: 'Delivered', label: 'Delivered', icon: 'fa-house-circle-check' }
    ];
    const currIdx = o.status === 'Cancelled' ? -1 : steps.findIndex(s => s.key === (o.status || 'Pending'));
    const stepperHtml = o.status === 'Cancelled'
        ? `<div class="err-box" style="display:block;text-align:center;font-weight:700"><i class="fa-solid fa-ban"></i> এই অর্ডারটি বাতিল করা হয়েছে।</div>`
        : `<div class="track-stepper">${steps.map((st, i) => `<div class="ts-step ${i < currIdx ? 'done' : (i === currIdx ? 'curr' : '')}"><div class="ts-dot"><i class="fa-solid ${st.icon}"></i></div><span>${st.label}</span></div>`).join('')}</div>`;
    const currLoc = o.currentLocation || getDefaultLocationText(o.status);
    const hist = (Array.isArray(o.trackingHistory) && o.trackingHistory.length) ? [...o.trackingHistory].reverse() : [{ status: o.status || 'Pending', location: currLoc, note: 'অর্ডার সিস্টেমে রেকর্ড করা হয়েছে', time: o.time || '' }];
    let courierUrl = '';
    if (o.courier === 'Steadfast' && o.trackingCode) courierUrl = `https://steadfast.com.bd/t/${encodeURIComponent(o.trackingCode)}`;
    else if (o.courier === 'Pathao' && o.trackingCode) courierUrl = `https://merchant.pathao.com/tracking?consignment_id=${encodeURIComponent(o.trackingCode)}`;
    else if (o.courier === 'RedX' && o.trackingCode) courierUrl = `https://redx.com.bd/track-global-parcel/?trackingId=${encodeURIComponent(o.trackingCode)}`;

    return `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
        <div><strong>Order #${esc(o.orderId)}</strong> <small style="color:#64748b">(${esc(o.items)})</small></div>
        <span class="oc-status st-${(o.status || 'Pending').replace(/\s+/g, '')}">${esc(o.status || 'Pending')}</span>
    </div>${stepperHtml}
    <div class="live-loc-hero" style="background:linear-gradient(135deg,#eff6ff,#f8fafc);border-color:#93c5fd">
        <div class="live-loc-icon" style="background:#1d4ed8"><i class="fa-solid fa-location-crosshairs"></i></div>
        <div style="flex:1">
            <small style="color:#1e3a8a;font-weight:700">পণ্য এখন কোথায় আছে:</small>
            <h4 style="font-size:14.5px;color:#0f172a">${esc(currLoc)}</h4>
            ${o.courier || o.trackingCode ? `<p style="font-size:12px;color:#1d4ed8;margin-top:2px">Courier: <b>${esc(o.courier || 'Standard')}</b> ${o.trackingCode ? `• ID: <b>${esc(o.trackingCode)}</b>` : ''}</p>` : ''}
        </div>
        ${courierUrl ? `<a href="${courierUrl}" target="_blank" class="cm-btn-blue-sm" style="border-radius:50px;padding:7px 14px">Courier Track <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
    </div>
    <h4 style="font-size:13px;margin-bottom:10px"><i class="fa-solid fa-clock-rotate-left"></i> ডেলিভারি টাইমলাইন:</h4>
    <div class="track-timeline">${hist.map(h => `<div class="tl-item"><h5>${esc(h.status)} — ${esc(h.location)}</h5>${h.note ? `<p>${esc(h.note)}</p>` : ''}<small>${esc(h.time)}</small></div>`).join('')}</div>`;
}

function renderDashTrackingQuickChips() {
    const q = $('cmDashTrackQuick'); if (!q) return;
    if (!myOrders.length) { q.innerHTML = ''; return; }
    q.innerHTML = `<small style="width:100%;color:#64748b;font-weight:600">আপনার সাম্প্রতিক অর্ডার:</small>` +
        myOrders.slice(0, 5).map(o => `<button type="button" class="cm-flt-btn" onclick="trackFromDashboard('${esc(o.orderId)}')">#${esc(o.orderId)} (${esc(o.status)})</button>`).join('');
}
function trackFromDashboard(oid) { switchDashTab('cmTabTracking'); if ($('cmDashTrackInp')) $('cmDashTrackInp').value = oid; searchDashOrderTracking(); }
async function searchDashOrderTracking() {
    const oid = ($('cmDashTrackInp')?.value || '').trim().toUpperCase(), resBox = $('cmDashTrackResult');
    if (!oid) return showToast('Order ID লিখুন!');
    resBox.innerHTML = '<p style="text-align:center;padding:24px;color:#64748b">লাইভ ট্র্যাকিং তথ্য আনা হচ্ছে...</p>';
    try {
        const o = await (await fetch(`${FB_URL}/orders/${oid}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        resBox.innerHTML = o ? buildTrackingHtml(o) : '<div class="err-box" style="display:block;text-align:center">এই Order ID-তে কোনো অর্ডার পাওয়া যায়নি!</div>';
    } catch (e) { resBox.innerHTML = '<p style="color:#dc2626;text-align:center">লোড করা যায়নি!</p>'; }
}

function openTrackSearchModal() {
    $('trackSearchInput').value = '';
    $('trackResultBody').innerHTML = '<p style="text-align:center;color:var(--muted);padding:20px;font-size:13px">আপনার Order ID দিয়ে ট্র্যাক করুন (যেমন: CM-123456)।</p>';
    openModal('trackModal');
}
async function searchOrderTracking() { const oid = $('trackSearchInput').value.trim().toUpperCase(); if (!oid) return showToast('Order ID লিখুন!'); await viewOrderTracking(oid); }
async function viewOrderTracking(oid) {
    openModal('trackModal'); $('trackSearchInput').value = oid;
    const body = $('trackResultBody'); body.innerHTML = '<p style="text-align:center;padding:24px;color:var(--muted)">লাইভ ট্র্যাকিং তথ্য আনা হচ্ছে...</p>';
    try {
        const o = await (await fetch(`${FB_URL}/orders/${oid}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        body.innerHTML = o ? buildTrackingHtml(o) : '<div class="err-box" style="display:block;text-align:center">এই Order ID-তে কোনো অর্ডার পাওয়া যায়নি!</div>';
    } catch (e) { body.innerHTML = '<p style="color:#dc2626;text-align:center">লোড করা যায়নি!</p>'; }
}

/* 9. Universal Gmail OTP Security (Info, Email, Phone, Address, Password) */
async function sendUniversalProfileOtp(emailInputId, purpose, otpWrapId, errId, okId, btnId, customTargetEmail = null) {
    if (!currentUser) return false;
    const err = $(errId), ok = $(okId), btn = $(btnId);
    if (err) err.style.display = 'none'; if (ok) ok.style.display = 'none';

    const typedEmail = (customTargetEmail || $(emailInputId)?.value || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail)) {
        if (err) { err.textContent = 'সঠিক Gmail / Email Address লিখুন!'; err.style.display = 'block'; }
        return false;
    }

    btn.disabled = true; const origHtml = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> পাঠানো হচ্ছে...';

    try {
        const dbUser = await (await fetch(`${FB_URL}/users/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!dbUser) { err.textContent = 'অ্যাকাউন্ট পাওয়া যায়নি!'; err.style.display = 'block'; return false; }

        if (purpose !== 'email_add_first') {
            if (!dbUser.email) { err.textContent = 'আপনার অ্যাকাউন্টে কোনো Gmail যুক্ত নেই! আগে ডান পাশ থেকে নতুন Gmail যোগ করুন।'; err.style.display = 'block'; return false; }
            if (dbUser.email.trim().toLowerCase() !== typedEmail) { err.textContent = 'আপনার লেখা Gmail-টি এই অ্যাকাউন্টের সাথে মিলছে না!'; err.style.display = 'block'; return false; }
        }

        const existing = await (await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, { cache: 'no-store' })).json();
        const localLock = Number(localStorage.getItem('cm_otp_lock_' + currentUser.phone) || 0);
        const activeLock = Math.max(Number(existing?.lockedUntil || 0), localLock);
        if (activeLock > Date.now()) {
            const rem = Math.ceil((activeLock - Date.now()) / 1000);
            err.textContent = `নিরাপত্তার জন্য ${Math.floor(rem / 60)} মিনিট ${rem % 60} সেকেন্ড অপেক্ষা করুন।`;
            err.style.display = 'block'; return false;
        }

        const prevAttempts = (existing && (!existing.lockedUntil || Date.now() > existing.lockedUntil)) ? Number(existing.attempts || 0) : 0;
        const newAttempts = (existing && existing.lockedUntil && Date.now() > existing.lockedUntil) ? 1 : (prevAttempts + 1);
        const newLock = newAttempts >= 3 ? (Date.now() + 5 * 60 * 1000) : 0;
        if (newLock > 0) localStorage.setItem('cm_otp_lock_' + currentUser.phone, String(newLock));
        else localStorage.removeItem('cm_otp_lock_' + currentUser.phone);

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: currentUser.phone, name: dbUser.name, email: typedEmail, code: otp, purpose, expiresAt: Date.now() + 180000, attempts: newAttempts, lockedUntil: newLock, createdAt: new Date().toLocaleString('bn-BD') })
        });

        const s = getSettings(); let sent = false;
        if (s.emailjsPublicKey && s.emailjsServiceId && s.emailjsTemplateId) {
            const ej = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ service_id: s.emailjsServiceId.trim(), template_id: s.emailjsTemplateId.trim(), user_id: s.emailjsPublicKey.trim(), template_params: { to_email: typedEmail, to_name: dbUser.name, otp_code: otp, app_name: s.brand || 'CHITRO MART BD' } })
            });
            if (ej.ok) sent = true;
        }
        if (!sent) { err.textContent = 'Email-এ OTP পাঠানো যাচ্ছে না! Admin Settings-এ EmailJS সেট করা আছে কিনা দেখুন।'; err.style.display = 'block'; return false; }

        if ($(otpWrapId)) $(otpWrapId).style.display = 'block';
        if (ok) { ok.textContent = `${typedEmail} ঠিকানায় ৬-ডিজিটের OTP পাঠানো হয়েছে! (মেয়াদ ৩ মিনিট)`; ok.style.display = 'block'; }
        return true;
    } catch (ex) {
        if (err) { err.textContent = 'নেটওয়ার্ক সমস্যা! OTP পাঠানো যায়নি।'; err.style.display = 'block'; }
        return false;
    } finally {
        btn.disabled = false; btn.innerHTML = origHtml;
    }
}

async function verifyStoredOtp(otpCode, expectedPurpose, errId) {
    const err = $(errId);
    if (!/^\d{6}$/.test(otpCode)) { err.textContent = 'আগে Send OTP দিয়ে Gmail-এ পাওয়া ৬-ডিজিটের কোড লিখুন!'; err.style.display = 'block'; return false; }
    const req = await (await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
    if (!req || req.purpose !== expectedPurpose || req.code !== otpCode) { err.textContent = 'ভুল OTP কোড! আপনার Gmail চেক করুন।'; err.style.display = 'block'; return false; }
    if (Date.now() > req.expiresAt) { err.textContent = 'OTP কোডের মেয়াদ শেষ! আবার Send OTP দিন।'; err.style.display = 'block'; return false; }
    return true;
}

async function submitPersonalInfoWithOtp(e) {
    e.preventDefault(); if (!currentUser) return;
    const err = $('cmEdErr'), ok = $('cmEdOk'), btn = $('cmEdSaveBtn');
    err.style.display = 'none'; ok.style.display = 'none';

    const name = $('editProfName').value.trim(), altPhone = $('cmEditAltPhone').value.trim();
    const dob = $('cmEditDob').value, prefSize = $('cmEditPrefSize').value, delNote = $('cmEditDelNote').value.trim();
    const otpCode = ($('cmEdOtpInput')?.value || '').trim();

    if (!name) { err.textContent = 'আপনার নাম লিখুন!'; err.style.display = 'block'; return; }
    if (!selectedGenderVal) { err.textContent = 'অনুগ্রহ করে Gender সিলেক্ট করুন!'; err.style.display = 'block'; return; }
    if (altPhone) {
        const aChk = validateBdRealPhone(altPhone);
        if (!aChk.ok) { err.textContent = aChk.msg; err.style.display = 'block'; return; }
    }
    if ($('cmEdOtpWrap').style.display === 'none') { err.textContent = 'সেভ করার আগে আপনার Gmail লিখে Send OTP-তে ক্লিক করুন!'; err.style.display = 'block'; return; }

    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> যাচাই ও সেভ হচ্ছে...';
    try {
        if (!(await verifyStoredOtp(otpCode, 'profile_info', 'cmEdErr'))) return;
        const updatedAt = new Date().toLocaleString('bn-BD');
        const patchObj = { name, gender: selectedGenderVal, dob, altPhone, prefSize, delNote, updatedAt };
        await fetch(`${FB_URL}/users/${currentUser.phone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patchObj) });
        await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, { method: 'DELETE' });

        Object.assign(currentUser, patchObj);
        savePersistentUser(currentUser, true);
        updateStoreAccessUI(); paintDashboardUserHeader(); updateCompletionAndExtras();

        $('cmEdVerifyEmail').value = ''; $('cmEdOtpInput').value = ''; $('cmEdOtpWrap').style.display = 'none';
        ok.textContent = 'আপনার ব্যক্তিগত তথ্য সফলভাবে আপডেট হয়েছে!'; ok.style.display = 'block';
        showToast('প্রোফাইল সফলভাবে আপডেট হয়েছে!');
    } catch (ex) { err.textContent = 'সেভ করা যায়নি! আবার চেষ্টা করুন।'; err.style.display = 'block'; }
    finally { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-check-circle"></i> Verify OTP & Save Profile'; }
}

async function triggerEmailChangeOtp() {
    if (!currentUser) return;
    const err = $('cmEmErr'); err.style.display = 'none';
    const newEmail = $('cmEmNew').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) { err.textContent = 'সঠিক নতুন Gmail Address লিখুন!'; err.style.display = 'block'; return; }
    const all = (await (await fetch(`${FB_URL}/users.json?t=${Date.now()}`, { cache: 'no-store' })).json()) || {};
    if (Object.values(all).some(u => u && u.phone !== currentUser.phone && u.email && u.email.toLowerCase() === newEmail)) {
        err.textContent = 'এই Gmail-টি অন্য একটি অ্যাকাউন্টে ব্যবহৃত হচ্ছে!'; err.style.display = 'block'; return;
    }
    if (currentUser.email) {
        if (newEmail === currentUser.email.toLowerCase()) { err.textContent = 'নতুন Gmail-টি আগের Gmail-এর চেয়ে আলাদা হতে হবে!'; err.style.display = 'block'; return; }
        await sendUniversalProfileOtp('cmEmOld', 'email_change', 'cmEmOtpWrap', 'cmEmErr', 'cmEmOk', 'cmEmSendBtn');
    } else {
        await sendUniversalProfileOtp('cmEmNew', 'email_add_first', 'cmEmOtpWrap', 'cmEmErr', 'cmEmOk', 'cmEmSendBtn', newEmail);
    }
}

async function submitEmailChangeWithOtp(e) {
    e.preventDefault(); if (!currentUser) return;
    const err = $('cmEmErr'), ok = $('cmEmOk'), btn = $('cmEmSaveBtn');
    err.style.display = 'none'; ok.style.display = 'none';

    const newEmail = $('cmEmNew').value.trim().toLowerCase(), otpCode = ($('cmEmOtpInput')?.value || '').trim();
    const purpose = currentUser.email ? 'email_change' : 'email_add_first';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) { err.textContent = 'সঠিক নতুন Gmail দিন!'; err.style.display = 'block'; return; }
    if ($('cmEmOtpWrap').style.display === 'none') { err.textContent = 'আগে Send OTP বাটনে ক্লিক করুন!'; err.style.display = 'block'; return; }

    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> আপডেট হচ্ছে...';
    try {
        if (!(await verifyStoredOtp(otpCode, purpose, 'cmEmErr'))) return;
        const updatedAt = new Date().toLocaleString('bn-BD');
        await fetch(`${FB_URL}/users/${currentUser.phone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: newEmail, updatedAt }) });
        await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, { method: 'DELETE' });

        currentUser.email = newEmail; currentUser.updatedAt = updatedAt;
        savePersistentUser(currentUser, true);
        paintDashboardUserHeader(); updateCompletionAndExtras();

        $('cmEmOld').value = ''; $('cmEmNew').value = ''; $('cmEmOtpInput').value = ''; $('cmEmOtpWrap').style.display = 'none';
        ok.textContent = `আপনার Gmail সফলভাবে ${newEmail}-এ পরিবর্তন হয়েছে!`; ok.style.display = 'block';
        showToast('Gmail সফলভাবে পরিবর্তন হয়েছে!');
    } catch (ex) { err.textContent = 'Gmail পরিবর্তন করা যায়নি!'; err.style.display = 'block'; }
    finally { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-envelope"></i> Verify OTP & Update Gmail'; }
}

async function triggerPhoneChangeOtp() {
    if (!currentUser) return;
    const err = $('cmPhErr'); err.style.display = 'none';
    const chk = validateBdRealPhone($('cmPhNew')?.value);
    if (!chk.ok) { err.textContent = chk.msg; err.style.display = 'block'; return; }
    const newPhone = chk.phone;
    if (newPhone === currentUser.phone) { err.textContent = 'নতুন নম্বরটি বর্তমান নম্বরের চেয়ে আলাদা হতে হবে!'; err.style.display = 'block'; return; }
    const existingNew = await (await fetch(`${FB_URL}/users/${newPhone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
    if (existingNew) { err.textContent = 'এই মোবাইল নম্বর দিয়ে আগেই অন্য অ্যাকাউন্ট খোলা আছে!'; err.style.display = 'block'; return; }
    await sendUniversalProfileOtp('cmPhEmail', 'phone_change', 'cmPhOtpWrap', 'cmPhErr', 'cmPhOk', 'cmPhSendBtn');
}

async function submitPhoneChangeWithOtp(e) {
    e.preventDefault(); if (!currentUser) return;
    const err = $('cmPhErr'), ok = $('cmPhOk'), btn = $('cmPhSaveBtn');
    err.style.display = 'none'; ok.style.display = 'none';

    const oldPhone = currentUser.phone, chk = validateBdRealPhone($('cmPhNew')?.value);
    if (!chk.ok || chk.phone === oldPhone) { err.textContent = chk.ok ? 'নতুন নম্বরটি আলাদা হতে হবে!' : chk.msg; err.style.display = 'block'; return; }
    const newPhone = chk.phone, otpCode = ($('cmPhOtpInput')?.value || '').trim();
    if ($('cmPhOtpWrap').style.display === 'none') { err.textContent = 'আগে Send OTP বাটনে ক্লিক করে OTP নিন!'; err.style.display = 'block'; return; }

    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> নম্বর ও অর্ডার ট্রান্সফার হচ্ছে...';
    try {
        if (!(await verifyStoredOtp(otpCode, 'phone_change', 'cmPhErr'))) return;
        const existingNew = await (await fetch(`${FB_URL}/users/${newPhone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (existingNew) { err.textContent = 'এই নম্বরটি আগেই ব্যবহৃত!'; err.style.display = 'block'; return; }
        const oldUserObj = await (await fetch(`${FB_URL}/users/${oldPhone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!oldUserObj) { err.textContent = 'পুরোনো অ্যাকাউন্ট পাওয়া যায়নি!'; err.style.display = 'block'; return; }

        const updatedAt = new Date().toLocaleString('bn-BD');
        const migratedUser = Object.assign({}, oldUserObj, { phone: newPhone, previousPhone: oldPhone, updatedAt });
        await fetch(`${FB_URL}/users/${newPhone}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(migratedUser) });

        const allOrders = (await (await fetch(`${FB_URL}/orders.json?t=${Date.now()}`, { cache: 'no-store' })).json()) || {};
        const migPromises = [];
        for (const [oid, ord] of Object.entries(allOrders)) {
            if (ord && ord.customerPhone === oldPhone) {
                migPromises.push(fetch(`${FB_URL}/orders/${oid}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customerPhone: newPhone }) }));
            }
        }
        await Promise.all(migPromises);
        await fetch(`${FB_URL}/users/${oldPhone}.json`, { method: 'DELETE' });
        await fetch(`${FB_URL}/resetRequests/${oldPhone}.json`, { method: 'DELETE' });

        currentUser.phone = newPhone; currentUser.updatedAt = updatedAt;
        savePersistentUser(currentUser, true);
        if ($('orderPhone')) $('orderPhone').value = newPhone;
        if ($('directPhone')) $('directPhone').value = newPhone;
        updateStoreAccessUI(); paintDashboardUserHeader(); updateCompletionAndExtras();
        await loadCustomerOrders(true);

        $('cmPhEmail').value = ''; $('cmPhNew').value = ''; $('cmPhOtpInput').value = ''; $('cmPhOtpWrap').style.display = 'none';
        ok.textContent = `মোবাইল নম্বর সফলভাবে ${newPhone}-এ পরিবর্তন হয়েছে!`; ok.style.display = 'block';
        showToast('মোবাইল নম্বর সফলভাবে পরিবর্তন হয়েছে!');
    } catch (ex) { err.textContent = 'নম্বর পরিবর্তন করা যায়নি! আবার চেষ্টা করুন।'; err.style.display = 'block'; }
    finally { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-rotate"></i> Verify OTP & Change Number'; }
}

async function saveUserAddress(e) {
    e.preventDefault(); if (!currentUser) return;
    const err = $('cmAdErr'), ok = $('cmAdOk');
    if (err) err.style.display = 'none'; if (ok) ok.style.display = 'none';
    if ($('cmAdOtpWrap')?.style.display === 'none') {
        if (err) { err.textContent = 'ঠিকানা সেভ করতে আগে Gmail লিখে Send OTP দিন!'; err.style.display = 'block'; }
        return;
    }
    const otpCode = ($('cmAdOtpInput')?.value || '').trim();
    if (!(await verifyStoredOtp(otpCode, 'address_update', 'cmAdErr'))) return;

    const dist = $('addrDist').value.trim(), thana = $('addrThana').value.trim();
    if (!dist || !thana) return showToast('জেলা ও থানা সিলেক্ট করুন!');
    const div = (BD_GEO[dist] && BD_GEO[dist].div) ? BD_GEO[dist].div : $('addrDiv').value;
    const type = INSIDE_DHAKA_DISTS.includes(dist) ? 'dhaka' : 'outside';
    const addr = { div, dist, thana, area: $('addrArea').value.trim(), type, full: $('addrFull').value.trim() };
    $('addrDiv').value = div; $('addrType').value = type;

    await fetch(`${FB_URL}/users/${currentUser.phone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ savedAddress: addr }) });
    await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, { method: 'DELETE' }).catch(() => {});
    savePersistentUser(Object.assign({}, currentUser, { savedAddress: addr }), true);
    updateStoreAccessUI(); paintDashboardUserHeader(); updateCompletionAndExtras();
    if ($('cmAdVerifyEmail')) $('cmAdVerifyEmail').value = '';
    if ($('cmAdOtpInput')) $('cmAdOtpInput').value = '';
    if ($('cmAdOtpWrap')) $('cmAdOtpWrap').style.display = 'none';
    if (ok) { ok.textContent = 'OTP ভেরিফাইসহ ডেলিভারি লোকেশন সেভ হয়েছে!'; ok.style.display = 'block'; }
    showToast('ডেলিভারি লোকেশন সেভ হয়েছে!');
}

async function saveInstantPreferences() {
    if (!currentUser) return;
    const prefPay = $('cmPrefPaySelect')?.value || 'COD', notifOrder = !!$('cmPrefNotifOrd')?.checked, notifOffer = !!$('cmPrefNotifOff')?.checked;
    try {
        await fetch(`${FB_URL}/users/${currentUser.phone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefPay, notifOrder, notifOffer }) });
        Object.assign(currentUser, { prefPay, notifOrder, notifOffer });
        savePersistentUser(currentUser, true);
        showToast('পছন্দসমূহ সেভ হয়েছে!');
    } catch (e) {}
}

/* 10. Dashboard Change Password via Real Gmail OTP */
function resetProfilePassForm() {
    clearInterval(cmCpOtpLockTimer);
    if ($('cmCpStep1')) $('cmCpStep1').style.display = 'block';
    if ($('cmCpStep2')) $('cmCpStep2').style.display = 'none';
    if ($('cmCpErr')) $('cmCpErr').style.display = 'none';
    if ($('cmCpOk')) $('cmCpOk').style.display = 'none';
    ['cmCpEmail', 'cmCpOtp', 'cmCpNewPass', 'cmCpConfPass'].forEach(id => { if ($(id)) $(id).value = ''; });
    if (currentUser) {
        const lk = Number(localStorage.getItem('cm_otp_lock_' + currentUser.phone) || 0);
        if (lk > Date.now()) showProfileCpCooldown(lk);
        else if ($('cmCpSendBtn')) { $('cmCpSendBtn').disabled = false; $('cmCpSendBtn').innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP'; }
    }
}

function showProfileCpCooldown(until) {
    clearInterval(cmCpOtpLockTimer);
    const err = $('cmCpErr'), btn = $('cmCpSendBtn');
    const tick = () => {
        const rem = Math.ceil((until - Date.now()) / 1000);
        if (rem <= 0) { clearInterval(cmCpOtpLockTimer); if (err) err.style.display = 'none'; if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP'; } return; }
        const m = Math.floor(rem / 60), s = rem % 60;
        if (err) { err.textContent = `আপনি পরপর ২ বার OTP পাঠিয়েছেন! নিরাপত্তার জন্য ${m} মিনিট ${String(s).padStart(2, '0')} সেকেন্ড অপেক্ষা করুন।`; err.style.display = 'block'; }
        if (btn) { btn.disabled = true; btn.innerHTML = `<i class="fa-solid fa-clock"></i> অপেক্ষা করুন (${m}:${String(s).padStart(2, '0')})`; }
    };
    tick(); cmCpOtpLockTimer = setInterval(tick, 1000);
}

async function requestProfilePassOtp(e) {
    e.preventDefault(); if (!currentUser) return;
    const err = $('cmCpErr'), ok = $('cmCpOk'), btn = $('cmCpSendBtn');
    err.style.display = 'none'; ok.style.display = 'none';
    const typedEmail = $('cmCpEmail').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail)) { err.textContent = 'সঠিক Gmail / Email Address লিখুন!'; err.style.display = 'block'; return; }

    let isLocked = false;
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> যাচাই ও পাঠানো হচ্ছে...';
    try {
        const dbUser = await (await fetch(`${FB_URL}/users/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!dbUser) { err.textContent = 'অ্যাকাউন্ট পাওয়া যায়নি!'; err.style.display = 'block'; return; }
        if (!dbUser.email) { err.innerHTML = 'আপনার অ্যাকাউন্টে এখনো কোনো Gmail যুক্ত নেই! আগে <button type="button" class="link-btn" onclick="switchDashTab(\'cmTabEdit\')">Edit Profile</button> থেকে আপনার Gmail সেভ করুন।'; err.style.display = 'block'; return; }
        if (dbUser.email.trim().toLowerCase() !== typedEmail) { err.textContent = 'আপনার লেখা Gmail-টি এই অ্যাকাউন্টের সাথে মিলছে না! আপনার অ্যাকাউন্টের সঠিক Gmail লিখুন।'; err.style.display = 'block'; return; }

        const existing = await (await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, { cache: 'no-store' })).json();
        const localLock = Number(localStorage.getItem('cm_otp_lock_' + currentUser.phone) || 0);
        const activeLock = Math.max(Number(existing?.lockedUntil || 0), localLock);
        if (activeLock > Date.now()) { isLocked = true; showProfileCpCooldown(activeLock); return; }

        const prevAttempts = (existing && (!existing.lockedUntil || Date.now() > existing.lockedUntil)) ? Number(existing.attempts || 0) : 0;
        const newAttempts = (existing && existing.lockedUntil && Date.now() > existing.lockedUntil) ? 1 : (prevAttempts + 1);
        const newLock = newAttempts >= 2 ? (Date.now() + 5 * 60 * 1000) : 0;
        if (newLock > 0) localStorage.setItem('cm_otp_lock_' + currentUser.phone, String(newLock));
        else localStorage.removeItem('cm_otp_lock_' + currentUser.phone);

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: currentUser.phone, name: dbUser.name, email: typedEmail, code: otp, expiresAt: Date.now() + 180000, attempts: newAttempts, lockedUntil: newLock, createdAt: new Date().toLocaleString('bn-BD') })
        });

        const s = getSettings(); let sentDirect = false;
        if (s.emailjsPublicKey && s.emailjsServiceId && s.emailjsTemplateId) {
            const ej = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ service_id: s.emailjsServiceId.trim(), template_id: s.emailjsTemplateId.trim(), user_id: s.emailjsPublicKey.trim(), template_params: { to_email: typedEmail, to_name: dbUser.name, otp_code: otp, app_name: s.brand || 'CHITRO MART BD' } })
            });
            if (ej.ok) sentDirect = true;
        }
        if (!sentDirect) { err.textContent = 'এই মুহূর্তে Email-এ OTP পাঠানো যাচ্ছে না! Admin Settings-এ EmailJS সেট করা আছে কিনা যাচাই করুন।'; err.style.display = 'block'; return; }

        $('cmCpStep1').style.display = 'none'; $('cmCpStep2').style.display = 'block';
        ok.textContent = `আপনার ${typedEmail} ঠিকানায় ৬-ডিজিটের OTP পাঠানো হয়েছে! ইমেইল চেক করুন (মেয়াদ ৩ মিনিট)।`;
        ok.style.display = 'block';
        if (typeof applyPasswordToggles === 'function') setTimeout(applyPasswordToggles, 60);
    } catch (ex) { err.textContent = 'নেটওয়ার্ক সমস্যা! কোড পাঠানো যায়নি।'; err.style.display = 'block'; }
    finally { if (!isLocked) { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Send OTP'; } }
}

async function verifyProfileOtpChangePass(e) {
    e.preventDefault(); if (!currentUser) return;
    const err = $('cmCpErr'), ok = $('cmCpOk'), btn = $('cmCpSaveBtn');
    err.style.display = 'none';
    const otp = $('cmCpOtp').value.trim(), newPass = $('cmCpNewPass').value, confPass = $('cmCpConfPass').value;
    if (!/^\d{6}$/.test(otp)) { err.textContent = 'সঠিক ৬-ডিজিটের OTP কোড দিন!'; err.style.display = 'block'; return; }
    if (newPass.length < 4) { err.textContent = 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের দিন!'; err.style.display = 'block'; return; }
    if (newPass !== confPass) { err.textContent = 'দুইটি পাসওয়ার্ড মেলেনি!'; err.style.display = 'block'; return; }

    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> আপডেট হচ্ছে...';
    try {
        const req = await (await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' })).json();
        if (!req || req.code !== otp) { err.textContent = 'ভুল OTP কোড! আপনার Gmail ভালোভাবে চেক করুন।'; err.style.display = 'block'; return; }
        if (Date.now() > req.expiresAt) { err.textContent = 'OTP কোডের মেয়াদ শেষ হয়ে গেছে! আবার নতুন কোড পাঠান।'; err.style.display = 'block'; return; }

        await fetch(`${FB_URL}/users/${currentUser.phone}.json`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pass: newPass }) });
        await fetch(`${FB_URL}/resetRequests/${currentUser.phone}.json`, { method: 'DELETE' });
        resetProfilePassForm();
        ok.textContent = 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!'; ok.style.display = 'block';
        showToast('পাসওয়ার্ড সফলভাবে আপডেট হয়েছে!');
    } catch (ex) { err.textContent = 'নেটওয়ার্ক সমস্যা! পাসওয়ার্ড পরিবর্তন করা যায়নি।'; err.style.display = 'block'; }
    finally { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-key"></i> Verify OTP & Change Password'; }
}
