/* =========================================================
   CHITRO MART BD — 64-District Geo, Cart, Wishlist & Orders (js/cart-order.js)
   ========================================================= */

let cmCloudSyncTimer = null;

/* 1. 64-District Smart Address & Auto Delivery Charge */
function matchDistrictKey(rawDist) {
    if (!rawDist) return '';
    const clean = rawDist.trim().toLowerCase();
    if (BD_GEO[rawDist]) return rawDist;
    for (const k of Object.keys(BD_GEO)) {
        if (k.toLowerCase() === clean || BD_GEO[k].bn === rawDist.trim()) return k;
    }
    for (const item of OUTSIDE_KEYWORDS) { if (item.reg.test(rawDist)) return item.dist; }
    if (/dhaka|ঢাকা/i.test(rawDist)) return 'Dhaka';
    if (/gazipur|গাজীপুর/i.test(rawDist)) return 'Gazipur';
    if (/narayanganj|narayangonj|নারায়ণগঞ্জ|নারায়ণগঞ্জ/i.test(rawDist)) return 'Narayanganj';
    return '';
}

function populateDistSelect(selId) {
    const el = $(selId); if (!el) return;
    const prev = el.value;
    el.innerHTML = `<option value="">-- জেলা সিলেক্ট করুন (৬৪ জেলা) * --</option>` +
        Object.keys(BD_GEO).map(k => `<option value="${esc(k)}">${esc(k)} (${BD_GEO[k].bn})</option>`).join('');
    if (prev && BD_GEO[prev]) el.value = prev;
}

function populateThanaSelect(dist, selId) {
    const el = $(selId); if (!el) return;
    if (!dist || !BD_GEO[dist]) { el.innerHTML = `<option value="">-- আগে জেলা দিন * --</option>`; return; }
    el.innerHTML = `<option value="">-- থানা / উপজেলা * --</option>` +
        BD_GEO[dist].thanas.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('') +
        `<option value="Other (অন্যান্য)">Other (অন্যান্য)</option>`;
}

function applyAutoDeliveryUI(mode, dist) {
    const s = getSettings();
    if (!dist || !BD_GEO[dist]) {
        if (mode === 'direct') {
            directDeliveryArea = '';
            $('delDhakaBtn')?.classList.remove('active'); $('delOutBtn')?.classList.remove('active');
            if ($('directDelNote')) { $('directDelNote').className = 'del-auto-note pending'; $('directDelNote').innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> আপনার জেলা সিলেক্ট করলে ডেলিভারি চার্জ অটোমেটিক সেট হবে'; }
            updateDirectOrderTotal();
        } else {
            cartDeliveryArea = '';
            $('cartDhakaBtn')?.classList.remove('active'); $('cartOutBtn')?.classList.remove('active');
            if ($('cartDelNote')) { $('cartDelNote').className = 'del-auto-note pending'; $('cartDelNote').innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> জেলা সিলেক্ট করলে চার্জ অটো সেট হবে'; }
            renderCart();
        }
        return;
    }
    const isInside = INSIDE_DHAKA_DISTS.includes(dist), area = isInside ? 'dhaka' : 'outside';
    if (mode === 'direct') {
        directDeliveryArea = area;
        $('delDhakaBtn')?.classList.toggle('active', isInside); $('delOutBtn')?.classList.toggle('active', !isInside);
        if ($('directDelNote')) {
            $('directDelNote').className = 'del-auto-note' + (isInside ? '' : ' outside');
            $('directDelNote').innerHTML = isInside
                ? `<i class="fa-solid fa-circle-check"></i> ${esc(dist)} (${BD_GEO[dist].bn}) — ঢাকার ভেতরে (৳${s.dhakaCharge}) অটো সেট হয়েছে`
                : `<i class="fa-solid fa-truck-fast"></i> ${esc(dist)} (${BD_GEO[dist].bn}) — ঢাকার বাইরে (৳${s.outsideCharge}) অটো সেট হয়েছে`;
        }
        updateDirectOrderTotal();
    } else {
        cartDeliveryArea = area;
        $('cartDhakaBtn')?.classList.toggle('active', isInside); $('cartOutBtn')?.classList.toggle('active', !isInside);
        if ($('cartDelNote')) {
            $('cartDelNote').className = 'del-auto-note' + (isInside ? '' : ' outside');
            $('cartDelNote').innerHTML = isInside
                ? `<i class="fa-solid fa-circle-check"></i> ${esc(dist)} — ঢাকার ভেতরে (৳${s.dhakaCharge})`
                : `<i class="fa-solid fa-truck-fast"></i> ${esc(dist)} — ঢাকার বাইরে (৳${s.outsideCharge})`;
        }
        renderCart();
    }
}

function onGeoDistChange(mode) {
    const dist = $(mode === 'direct' ? 'directDist' : 'cartDist').value;
    populateThanaSelect(dist, mode === 'direct' ? 'directThana' : 'cartThana');
    applyAutoDeliveryUI(mode, dist);
}
function onGeoThanaChange(mode) {
    const dist = $(mode === 'direct' ? 'directDist' : 'cartDist').value;
    if (dist) applyAutoDeliveryUI(mode, dist);
}

function smartDetectAddress(mode) {
    const isDirect = mode === 'direct', distEl = $(isDirect ? 'directDist' : 'cartDist'), thanaEl = $(isDirect ? 'directThana' : 'cartThana');
    if (!distEl || !thanaEl) return;
    const txt = isDirect ? `${$('directArea')?.value || ''} ${$('directAddress')?.value || ''}` : `${$('cartArea')?.value || ''} ${$('orderAddress')?.value || ''}`;
    if (!txt.trim()) return;
    if (!distEl.value || INSIDE_DHAKA_DISTS.includes(distEl.value)) {
        for (const item of OUTSIDE_KEYWORDS) {
            if (item.reg.test(txt)) {
                if (distEl.value !== item.dist) {
                    distEl.value = item.dist; populateThanaSelect(item.dist, thanaEl.id); applyAutoDeliveryUI(mode, item.dist);
                    showToast(`ঠিকানায় "${item.dist}" ধরা পড়েছে! ডেলিভারি চার্জ ৳${getSettings().outsideCharge} হয়েছে।`);
                }
                return;
            }
        }
    }
    if (!distEl.value) {
        for (const h of INSIDE_HINTS) {
            if (h.reg.test(txt)) {
                distEl.value = h.dist; populateThanaSelect(h.dist, thanaEl.id);
                if (h.thana && [...thanaEl.options].some(o => o.value === h.thana)) thanaEl.value = h.thana;
                applyAutoDeliveryUI(mode, h.dist); return;
            }
        }
    }
}

function onProfileDistChange() {
    const dist = $('addrDist').value; populateThanaSelect(dist, 'addrThana');
    if (dist && BD_GEO[dist]) { $('addrDiv').value = BD_GEO[dist].div; $('addrType').value = INSIDE_DHAKA_DISTS.includes(dist) ? 'dhaka' : 'outside'; }
}
function syncProfileAddrType() {
    const dist = $('addrDist').value;
    if (dist && BD_GEO[dist]) {
        const correct = INSIDE_DHAKA_DISTS.includes(dist) ? 'dhaka' : 'outside';
        if ($('addrType').value !== correct) { $('addrType').value = correct; showToast(`${dist} অনুযায়ী ডেলিভারি এরিয়া অটোমেটিক সেট করা আছে!`); }
    }
}
function applySavedAddressToForm(mode) {
    if (!currentUser || !currentUser.savedAddress) return;
    const sa = currentUser.savedAddress, matchedDist = matchDistrictKey(sa.dist || '');
    const distId = mode === 'direct' ? 'directDist' : 'cartDist', thanaId = mode === 'direct' ? 'directThana' : 'cartThana', areaId = mode === 'direct' ? 'directArea' : 'cartArea', addrId = mode === 'direct' ? 'directAddress' : 'orderAddress';
    if (matchedDist && $(distId)) {
        $(distId).value = matchedDist; populateThanaSelect(matchedDist, thanaId);
        if (sa.thana && [...$(thanaId).options].some(o => o.value === sa.thana)) $(thanaId).value = sa.thana;
        applyAutoDeliveryUI(mode, matchedDist);
    }
    if (sa.area && $(areaId) && !$(areaId).value) $(areaId).value = sa.area;
    if (sa.full && $(addrId) && !$(addrId).value) $(addrId).value = sa.full;
}

/* 2. Direct Order Checkout */
function openOrderModal(id, preSize = null) {
    if (!currentUser) {
        pendingAfterAuth = () => openOrderModal(id, preSize);
        showToast('অর্ডার করতে আগে Login অথবা Continue with Google করুন!');
        openAuthTab('loginPane');
        return;
    }
    const p = storeData.products.find(x => x.id === id); if (!p) return;
    activeOrderProd = p; activeOrderQty = 1; directCoupon = null; directDeliveryArea = '';
    $('directCouponInput').value = ''; $('directPayPhone').value = ''; $('directTrxId').value = '';
    populateDistSelect('directDist');
    $('directDist').value = ''; populateThanaSelect('', 'directThana');
    $('directArea').value = ''; $('directAddress').value = '';

    const sz = extractSizes(p), imgs = getProductImages(p);
    activeOrderSize = preSize || (sz.length ? sz[0] : '');
    $('ordImg').src = imgs[0] || ''; $('ordImg').alt = p.name || 'Selected Product Image';
    $('ordTitle').textContent = p.name;
    $('ordUnitPrice').innerHTML = `৳ ${formatPrice(p.price)} <small style="color:#64748b;font-weight:500">${p.sku ? '• SKU: ' + esc(p.sku) + ' ' : ''}• ID: ${esc(p.id)}</small>`;

    const s = getSettings();
    let defaultPay = s.enableCOD !== '0' ? 'COD' : (s.enableBkash !== '0' ? 'bKash' : 'Nagad');
    if (currentUser.prefPay) {
        const pp = currentUser.prefPay;
        if ((pp === 'COD' && s.enableCOD !== '0') || (pp === 'bKash' && s.enableBkash !== '0') || (pp === 'Nagad' && s.enableNagad !== '0')) {
            defaultPay = pp;
        }
    }
    setDirectPay(defaultPay);

    $('ordSizeSection').innerHTML = sz.length
        ? `<span class="size-picker-label">সাইজ *</span><div class="size-pills" id="ordSizePills">${sz.map(sv => `<button type="button" class="size-pill-btn ${sv === activeOrderSize ? 'active' : ''}" onclick="selectOrderSize('${esc(sv)}',this)">${esc(sv)}</button>`).join('')}</div>`
        : `<div class="form-group"><label>সাইজ / কালার (ঐচ্ছিক)</label><input type="text" id="ordCustomSize" placeholder="M / L / XL বা Black"></div>`;

    $('directName').value = currentUser.name; $('directPhone').value = currentUser.phone;
    if (currentUser.savedAddress) applySavedAddressToForm('direct');
    else applyAutoDeliveryUI('direct', '');
    openModal('orderModal');
}

function applyDirectCoupon() { const cp = findCoupon($('directCouponInput').value.trim()); directCoupon = cp || null; showToast(cp ? `কুপন (${cp.code}) অ্যাপ্লাই হয়েছে!` : 'সঠিক কুপন কোড নয়!'); updateDirectOrderTotal(); }
function selectOrderSize(sz, btn) { activeOrderSize = sz; document.querySelectorAll('#ordSizePills .size-pill-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }

function setDirectDelivery(a) {
    const dist = $('directDist')?.value;
    if (!dist) { showToast('আগে উপরের ঘর থেকে আপনার জেলা সিলেক্ট করুন!'); $('directDist')?.focus(); return; }
    const correctArea = INSIDE_DHAKA_DISTS.includes(dist) ? 'dhaka' : 'outside';
    if (a !== correctArea) { showToast(`আপনার সিলেক্ট করা জেলা (${dist}) অনুযায়ী চার্জ অটোমেটিক সেট করা হয়েছে!`); applyAutoDeliveryUI('direct', dist); return; }
    directDeliveryArea = a; $('delDhakaBtn').classList.toggle('active', a === 'dhaka'); $('delOutBtn').classList.toggle('active', a === 'outside'); updateDirectOrderTotal();
}

function setDirectPay(m) {
    directPayMethod = m; const s = getSettings();
    $('dCardCOD').className = 'cm-pay-card' + (m === 'COD' ? ' selected' : '');
    $('dCardBkash').className = 'cm-pay-card' + (m === 'bKash' ? ' selected' : '');
    $('dCardNagad').className = 'cm-pay-card' + (m === 'Nagad' ? ' selected' : '');
    const box = $('directPayBox');
    if (m === 'COD') box.style.display = 'none';
    else {
        box.style.display = 'block'; box.className = 'pay-instruction-box' + (m === 'Nagad' ? ' nagad-style' : '');
        $('directPayTitle').textContent = `${m} Personal নম্বরে Send Money করুন:`;
        $('directMerchantNum').textContent = m === 'bKash' ? s.bkash : s.nagad;
    }
}
function copyPayNumber(m) { const s = getSettings(), num = (m === 'Nagad' ? s.nagad : s.bkash) || '01999928788'; navigator.clipboard?.writeText(num).catch(() => {}); showToast(`পেমেন্ট নম্বর কপি হয়েছে: ${num}`); }
function changeDirectQty(d) { activeOrderQty = Math.max(1, activeOrderQty + d); updateDirectOrderTotal(); }
function updateDirectOrderTotal() {
    $('ordQty').textContent = activeOrderQty; if (!activeOrderProd) return;
    const s = getSettings(), sub = activeOrderProd.price * activeOrderQty, disc = calcCouponDiscount(sub, directCoupon);
    const hasArea = directDeliveryArea === 'dhaka' || directDeliveryArea === 'outside';
    const del = hasArea ? (directDeliveryArea === 'dhaka' ? Number(s.dhakaCharge) : Number(s.outsideCharge)) : 0;
    $('ordSubTotal').textContent = '৳ ' + formatPrice(sub);
    $('ordDiscRow').style.display = disc > 0 ? 'flex' : 'none';
    $('ordDiscVal').textContent = '- ৳ ' + formatPrice(disc);
    $('ordDelCharge').textContent = hasArea ? ('৳ ' + formatPrice(del)) : 'জেলা সিলেক্ট করুন';
    $('ordTotalPrice').textContent = '৳ ' + formatPrice(sub - disc + del);
}

async function submitDirectOrder(e) {
    e.preventDefault(); if (!activeOrderProd) return;
    smartDetectAddress('direct');
    const name = $('directName').value.trim(), phone = $('directPhone').value.trim();
    const dist = $('directDist').value.trim(), thana = $('directThana').value.trim(), area = $('directArea').value.trim(), house = $('directAddress').value.trim();
    if (!name) { $('directName').focus(); return showToast('আপনার পূর্ণ নাম লিখুন!'); }
    const pChk = validateBdRealPhone(phone);
    if (!pChk.ok) { $('directPhone').focus(); return showToast(pChk.msg); }
    if (!dist) { $('directDist').focus(); return showToast('আপনার জেলা সিলেক্ট করুন!'); }
    if (!thana) { $('directThana').focus(); return showToast('আপনার থানা / উপজেলা সিলেক্ট করুন!'); }
    if (!area) { $('directArea').focus(); return showToast('এলাকা / বাজার / মহল্লার নাম লিখুন!'); }
    if (!house) { $('directAddress').focus(); return showToast('বাসা / রোড নং লিখুন!'); }

    const isInside = INSIDE_DHAKA_DISTS.includes(dist); directDeliveryArea = isInside ? 'dhaka' : 'outside';
    const address = `${house}, ${area}, ${thana}, ${dist}`;
    const chosenSize = activeOrderSize || ($('ordCustomSize') ? $('ordCustomSize').value.trim() : '');
    const s = getSettings(); let payInfo = 'Cash On Delivery';
    if (directPayMethod !== 'COD') {
        const sp = $('directPayPhone').value.trim(), trx = $('directTrxId').value.trim();
        if (!sp || !trx) return showToast(`আপনার ${directPayMethod} নম্বর এবং TrxID দিন!`);
        payInfo = `${directPayMethod} (${directPayMethod === 'bKash' ? s.bkash : s.nagad}) | Sender: ${sp} | TrxID: ${trx}`;
    }
    const sub = activeOrderProd.price * activeOrderQty, disc = calcCouponDiscount(sub, directCoupon), del = isInside ? Number(s.dhakaCharge) : Number(s.outsideCharge), total = sub - disc + del, areaTxt = isInside ? 'ঢাকার ভেতরে' : 'ঢাকার বাইরে';
    const ordId = 'CM-' + Math.floor(100000 + Math.random() * 900000), nowStr = new Date().toLocaleString('bn-BD');
    const skuTag = (activeOrderProd.sku ? ' | SKU: ' + activeOrderProd.sku : '') + ' | ID: ' + activeOrderProd.id;
    const itemTxt = `${activeOrderProd.name}${chosenSize ? ` [${chosenSize}]` : ''} x${activeOrderQty}${skuTag}`;
    const orderObj = {
        orderId: ordId, items: itemTxt, subtotal: sub, discount: disc, coupon: directCoupon ? directCoupon.code : '',
        deliveryFee: del, total, area: areaTxt, district: dist, thana, payment: payInfo,
        customerName: name, customerPhone: pChk.phone, address, status: 'Pending', time: nowStr,
        currentLocation: 'অর্ডার গ্রহণ করা হয়েছে (ভেরিফিকেশন চলছে)', courier: '', trackingCode: '',
        trackingHistory: [{ status: 'Pending', location: 'CHITRO MART BD Order Desk', note: 'অর্ডার সফলভাবে জমা হয়েছে', time: nowStr }]
    };
    await saveOrderToFirebase(orderObj);
    const waMsg = `*নতুন অর্ডার (#${ordId})*\n\n🛍️ *পণ্য:* ${itemTxt}\n💵 দাম: ৳${formatPrice(sub)}${disc > 0 ? `\n🎟️ কুপন (${directCoupon.code}): -৳${formatPrice(disc)}` : ''}\n🚚 ডেলিভারি (${areaTxt}): ৳${formatPrice(del)}\n💰 *সর্বমোট: ৳${formatPrice(total)}*\n💳 *পেমেন্ট:* ${payInfo}\n\n👤 নাম: ${name}\n📞 ফোন: ${pChk.phone}\n📍 ঠিকানা: ${address}`;
    showOrderReceipt(orderObj, waMsg);
}

async function saveOrderToFirebase(o) {
    try { await fetch(`${FB_URL}/orders/${o.orderId}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); } catch (e) {}
}

function showOrderReceipt(ord, waMsg) {
    $('receiptBody').innerHTML = `<div class="receipt-box">
        <div class="receipt-check"><i class="fa-solid fa-check"></i></div>
        <h3 style="color:var(--navy)">অর্ডার সফলভাবে জমা হয়েছে!</h3>
        <span class="receipt-id">Order ID: #${ord.orderId}</span>
        <div class="receipt-details"><b>পণ্য:</b> ${esc(ord.items)}<br><b>সর্বমোট বিল:</b> ৳${formatPrice(ord.total)} (${esc(ord.area)})<br><b>পেমেন্ট:</b> ${esc(ord.payment)}<br><b>ক্রেতা:</b> ${esc(ord.customerName)} (${esc(ord.customerPhone)})<br><b>ঠিকানা:</b> ${esc(ord.address)}</div>
        <button onclick="viewOrderTracking('${ord.orderId}')" class="submit-primary-btn" style="background:var(--navy);margin-bottom:8px"><i class="fa-solid fa-route"></i> লাইভ ট্র্যাকিং দেখুন</button>
        <a href="${getWaLink()}?text=${encodeURIComponent(waMsg)}" target="_blank" class="submit-primary-btn" style="text-decoration:none"><i class="fa-brands fa-whatsapp" style="font-size:17px"></i> WhatsApp-এ কনফার্মেশন পাঠান</a>
    </div>`;
    openModal('receiptModal');
}

/* 3. Shopping Cart & Cloud Sync */
function addToCart(pid, sz = '') {
    const ex = cart.find(i => i.id === pid && (i.size || '') === (sz || ''));
    if (ex) ex.qty += 1; else cart.push({ id: pid, size: sz || '', qty: 1 });
    saveCart(); showToast('কার্টে যোগ হয়েছে!');
}
function updateQty(idx, d) { if (!cart[idx]) return; cart[idx].qty += d; if (cart[idx].qty <= 0) cart.splice(idx, 1); saveCart(); }
function deleteCartItemDirect(idx) {
    if (!cart[idx]) return;
    cart.splice(idx, 1);
    saveCart();
    showToast('কার্ট থেকে পণ্য মুছে ফেলা হয়েছে');
}
function setCartDelivery(a) {
    const dist = $('cartDist')?.value;
    if (!dist) { showToast('আগে নিচের ঘর থেকে আপনার জেলা সিলেক্ট করুন!'); $('cartDist')?.focus(); return; }
    const correctArea = INSIDE_DHAKA_DISTS.includes(dist) ? 'dhaka' : 'outside';
    if (a !== correctArea) { showToast(`আপনার সিলেক্ট করা জেলা (${dist}) অনুযায়ী চার্জ অটোমেটিক সেট করা হয়েছে!`); applyAutoDeliveryUI('cart', dist); return; }
    cartDeliveryArea = a; $('cartDhakaBtn').classList.toggle('active', a === 'dhaka'); $('cartOutBtn').classList.toggle('active', a === 'outside'); renderCart();
}
function applyCartCoupon() { const cp = findCoupon($('cartCouponInput').value.trim()); cartCoupon = cp || null; showToast(cp ? `কুপন (${cp.code}) অ্যাপ্লাই হয়েছে!` : 'সঠিক কুপন কোড নয়!'); renderCart(); }
function setCartPay(m) {
    cartPayMethod = m; const s = getSettings();
    $('cCardCOD').className = 'cm-pay-card' + (m === 'COD' ? ' selected' : '');
    $('cCardBkash').className = 'cm-pay-card' + (m === 'bKash' ? ' selected' : '');
    $('cCardNagad').className = 'cm-pay-card' + (m === 'Nagad' ? ' selected' : '');
    const box = $('cartPayBox');
    if (m === 'COD') box.style.display = 'none';
    else {
        box.style.display = 'block'; box.className = 'pay-instruction-box' + (m === 'Nagad' ? ' nagad-style' : '');
        $('cartPayTitle').textContent = `${m} Send Money নম্বর:`; $('cartMerchantNum').textContent = m === 'bKash' ? s.bkash : s.nagad;
    }
}

function saveCart() {
    localStorage.setItem('chitro_cart_v8', JSON.stringify(cart));
    renderCart();
    if (typeof updateMobileBadges === 'function') updateMobileBadges();
    pushCartWishlistToCloud();
}

function renderCart() {
    const totalQty = cart.reduce((s, i) => s + Number(i.qty || 1), 0);
    if ($('cartBadge')) $('cartBadge').textContent = totalQty;
    if ($('cmMobCartBadge')) $('cmMobCartBadge').textContent = totalQty;

    const c = $('cartItemsContainer'), f = $('checkoutFields'), dg = $('cartDelGrid'), dn = $('cartDelNote'), cr = $('cartCouponRow'), pl = $('cartPayList'), bb = $('cartBillBox'), lh = $('cartLoginHint');
    if (!c) return;
    if (!cart.length) {
        c.innerHTML = '<div class="drawer-empty"><i class="fa-solid fa-cart-arrow-down"></i><p>কার্ট খালি</p></div>';
        if (f) f.style.display = 'none'; if (dg) dg.style.display = 'none'; if (dn) dn.style.display = 'none';
        if (lh) lh.style.display = 'none'; if (cr) cr.style.display = 'none'; if (pl) pl.style.display = 'none';
        if (bb) bb.style.display = 'none'; if ($('cartPayBox')) $('cartPayBox').style.display = 'none';
        return;
    }
    let sub = 0;
    c.innerHTML = cart.map((item, idx) => {
        const p = storeData.products.find(x => x.id === item.id); if (!p) return '';
        sub += p.price * item.qty;
        return `<div class="drawer-item" style="align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f1f5f9">
            <img src="${getProductImages(p)[0] || ''}" alt="${esc(p.name)}" style="width:56px;height:56px;object-fit:cover;border-radius:9px;border:1px solid #e2e8f0">
            <div style="flex:1;min-width:0">
                <h5 style="font-size:13px;font-weight:700;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}${item.size ? ` (${esc(item.size)})` : ''}</h5>
                <p style="font-size:12px;color:var(--primary);font-weight:700">৳ ${formatPrice(p.price)} x ${item.qty}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
                    <div class="qty-controls"><button type="button" onclick="updateQty(${idx},-1)">-</button><span>${item.qty}</span><button type="button" onclick="updateQty(${idx},1)">+</button></div>
                    <button type="button" class="cm-del-btn-pill" onclick="deleteCartItemDirect(${idx})" title="কার্ট থেকে স্থায়ীভাবে মুছুন"><i class="fa-solid fa-trash-can"></i> মুছুন</button>
                </div>
            </div>
        </div>`;
    }).join('');
    const s = getSettings(), disc = calcCouponDiscount(sub, cartCoupon), hasArea = cartDeliveryArea === 'dhaka' || cartDeliveryArea === 'outside';
    const del = hasArea ? (cartDeliveryArea === 'dhaka' ? Number(s.dhakaCharge) : Number(s.outsideCharge)) : 0;
    $('cartSubTotal').textContent = '৳ ' + formatPrice(sub);
    $('cartDiscRow').style.display = disc > 0 ? 'flex' : 'none';
    $('cartDiscVal').textContent = '- ৳ ' + formatPrice(disc);
    $('cartDelFee').textContent = hasArea ? ('৳ ' + formatPrice(del)) : 'জেলা সিলেক্ট করুন';
    $('cartTotal').textContent = '৳ ' + formatPrice(sub - disc + del);
    if (lh) lh.style.display = currentUser ? 'none' : 'flex';
    if (f) f.style.display = 'flex'; if (dg) dg.style.display = 'grid'; if (dn) dn.style.display = 'flex';
    if (cr) cr.style.display = 'flex'; if (pl) pl.style.display = 'flex'; if (bb) bb.style.display = 'block';
}

async function checkoutWhatsApp() {
    if (!cart.length) return showToast('কার্ট খালি!');
    if (!currentUser) {
        pendingAfterAuth = () => openDrawer('cartDrawer');
        showToast('অর্ডার কনফার্ম করতে আগে Login অথবা Continue with Google করুন!');
        openAuthTab('loginPane');
        return;
    }
    smartDetectAddress('cart');
    const name = $('orderName').value.trim(), phone = $('orderPhone').value.trim();
    const dist = $('cartDist').value.trim(), thana = $('cartThana').value.trim(), area = $('cartArea').value.trim(), house = $('orderAddress').value.trim();
    if (!name) { $('orderName').focus(); return showToast('আপনার নাম লিখুন!'); }
    const pChk = validateBdRealPhone(phone);
    if (!pChk.ok) { $('orderPhone').focus(); return showToast(pChk.msg); }
    if (!dist) { $('cartDist').focus(); return showToast('আপনার জেলা সিলেক্ট করুন!'); }
    if (!thana) { $('cartThana').focus(); return showToast('আপনার থানা / উপজেলা সিলেক্ট করুন!'); }
    if (!area) { $('cartArea').focus(); return showToast('এলাকা / বাজারের নাম লিখুন!'); }
    if (!house) { $('orderAddress').focus(); return showToast('বাসা / রোড নম্বর লিখুন!'); }

    const isInside = INSIDE_DHAKA_DISTS.includes(dist); cartDeliveryArea = isInside ? 'dhaka' : 'outside';
    const address = `${house}, ${area}, ${thana}, ${dist}`;
    const s = getSettings(); let payInfo = 'Cash On Delivery';
    if (cartPayMethod !== 'COD') {
        const pp = $('cartPayPhone').value.trim(), trx = $('cartTrxId').value.trim();
        if (!pp || !trx) return showToast('পেমেন্ট নম্বর ও TrxID দিন!');
        payInfo = `${cartPayMethod} (${cartPayMethod === 'bKash' ? s.bkash : s.nagad}) | Sender: ${pp} | TrxID: ${trx}`;
    }
    let sub = 0, itemsArr = [];
    cart.forEach(i => {
        const p = storeData.products.find(x => x.id === i.id);
        if (p) { sub += p.price * i.qty; itemsArr.push(`${p.name}${i.size ? ' [' + i.size + ']' : ''} x${i.qty}${p.sku ? ' | SKU: ' + p.sku : ''} | ID: ${p.id}`); }
    });
    const disc = calcCouponDiscount(sub, cartCoupon), del = isInside ? Number(s.dhakaCharge) : Number(s.outsideCharge), total = sub - disc + del, areaTxt = isInside ? 'ঢাকার ভেতরে' : 'ঢাকার বাইরে';
    const ordId = 'CM-' + Math.floor(100000 + Math.random() * 900000), nowStr = new Date().toLocaleString('bn-BD');
    const orderObj = {
        orderId: ordId, items: itemsArr.join(', '), subtotal: sub, discount: disc, coupon: cartCoupon ? cartCoupon.code : '',
        deliveryFee: del, total, area: areaTxt, district: dist, thana, payment: payInfo,
        customerName: name, customerPhone: pChk.phone, address, status: 'Pending', time: nowStr,
        currentLocation: 'অর্ডার গ্রহণ করা হয়েছে (ভেরিফিকেশন চলছে)', courier: '', trackingCode: '',
        trackingHistory: [{ status: 'Pending', location: 'CHITRO MART BD Order Desk', note: 'কার্ট অর্ডার জমা হয়েছে', time: nowStr }]
    };
    await saveOrderToFirebase(orderObj);
    cart = []; cartCoupon = null; saveCart();
    const waMsg = `*নতুন কার্ট অর্ডার (#${ordId})*\n\n🛍️ *পণ্য:* ${orderObj.items}\n💵 দাম: ৳${formatPrice(sub)}${disc > 0 ? `\n🎟️ কুপন (${orderObj.coupon}): -৳${formatPrice(disc)}` : ''}\n🚚 ডেলিভারি (${areaTxt}): ৳${formatPrice(del)}\n💰 *সর্বমোট: ৳${formatPrice(total)}*\n💳 *পেমেন্ট:* ${payInfo}\n\n👤 নাম: ${name}\n📞 ফোন: ${pChk.phone}\n📍 ঠিকানা: ${address}`;
    showOrderReceipt(orderObj, waMsg);
}

/* 4. Wishlist & Cloud Sync */
function toggleWishlist(pid) {
    if (wishlist.includes(pid)) { wishlist = wishlist.filter(i => i !== pid); showToast('Wishlist থেকে সরানো হয়েছে'); }
    else { wishlist.push(pid); showToast('Wishlist-এ যোগ হয়েছে!'); }
    localStorage.setItem('chitro_wish_v8', JSON.stringify(wishlist));
    renderProducts(); renderWishlist();
    if (typeof updateMobileBadges === 'function') updateMobileBadges();
    pushCartWishlistToCloud();
    if ($('cmTabWishlist')?.classList.contains('active') && typeof renderDashboardWishlist === 'function') renderDashboardWishlist();
    if ($('cmStatWish')) $('cmStatWish').textContent = wishlist.length;
}

function renderWishlist() {
    if ($('wishlistBadge')) $('wishlistBadge').textContent = wishlist.length;
    if ($('cmMobWishBadge')) $('cmMobWishBadge').textContent = wishlist.length;
    const c = $('wishlistItemsContainer'); if (!c) return;
    if (!wishlist.length) { c.innerHTML = '<div class="drawer-empty"><i class="fa-regular fa-heart"></i><p>Wishlist খালি</p></div>'; return; }
    c.innerHTML = wishlist.map(id => {
        const p = storeData.products.find(x => x.id === id); if (!p) return '';
        return `<div class="drawer-item" style="align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f1f5f9">
            <img src="${getProductImages(p)[0] || ''}" alt="${esc(p.name)}" style="width:56px;height:56px;object-fit:cover;border-radius:9px;border:1px solid #e2e8f0">
            <div style="flex:1;min-width:0">
                <h5 style="font-size:13px;font-weight:700;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</h5>
                <p style="font-size:12px;color:var(--primary);font-weight:700">৳ ${formatPrice(p.price)}</p>
                <div style="display:flex;gap:6px;margin-top:6px;align-items:center">
                    <button type="button" class="mini-cart-btn" style="margin:0;padding:5px 12px;font-weight:700;border-radius:6px" onclick="openOrderModal('${p.id}')">Order Now</button>
                    <button type="button" class="cm-del-btn-pill" onclick="toggleWishlist('${p.id}')" title="Wishlist থেকে মুছুন"><i class="fa-solid fa-trash-can"></i> মুছুন</button>
                </div>
            </div>
        </div>`;
    }).join('');
}

async function pushCartWishlistToCloud() {
    if (!currentUser || !currentUser.phone) return;
    try {
        await fetch(`${FB_URL}/users/${currentUser.phone}.json`, {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wishlist, cart })
        });
    } catch (e) {}
}
function scheduleCloudSync() { clearTimeout(cmCloudSyncTimer); cmCloudSyncTimer = setTimeout(pullCloudCartWishlist, 250); }
async function pullCloudCartWishlist() {
    if (!currentUser || !currentUser.phone) return;
    try {
        const r = await fetch(`${FB_URL}/users/${currentUser.phone}.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!r.ok) return;
        const dbU = await r.json(); if (!dbU) return;
        let changed = false;
        if (Array.isArray(dbU.wishlist)) {
            const mergedW = [...new Set([...wishlist, ...dbU.wishlist])];
            if (JSON.stringify(mergedW) !== JSON.stringify(wishlist)) { wishlist = mergedW; localStorage.setItem('chitro_wish_v8', JSON.stringify(wishlist)); changed = true; }
        }
        if (Array.isArray(dbU.cart) && dbU.cart.length && !cart.length) {
            cart = dbU.cart; localStorage.setItem('chitro_cart_v8', JSON.stringify(cart)); changed = true;
        }
        if (changed) { renderProducts(); renderWishlist(); renderCart(); if (typeof updateMobileBadges === 'function') updateMobileBadges(); }
    } catch (e) {}
}
