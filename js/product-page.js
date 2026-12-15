/* =========================================================
   CHITRO MART BD — Dedicated Product Landing Page Engine (js/product-page.js)
   ========================================================= */

let lpProduct = null;
let lpRelated = [];
let lpQty = 1;
let lpSize = "";
let lpDeliveryArea = "";
let lpPayMethod = "COD";
let lpCoupon = null;

function getTargetRouteCode() {
  if (window.__CM_ROUTE_CODE__) return String(window.__CM_ROUTE_CODE__).trim();
  const pathMatch = location.pathname.match(/\/p\/([^/?#]+)/i);
  if (pathMatch && pathMatch[1]) {
    try { return decodeURIComponent(pathMatch[1]).replace(/\/+$/, "").trim(); } catch (e) { return pathMatch[1]; }
  }
  const qs = new URLSearchParams(location.search);
  return (qs.get("sku") || qs.get("id") || qs.get("product") || qs.get("p") || "").trim();
}

function findProductByAnyCode(list, rawCode) {
  const code = String(rawCode || "").trim().toLowerCase();
  if (!code || !Array.isArray(list)) return null;
  return (
    list.find(p => p && String(p.sku || "").trim().toLowerCase() === code) ||
    list.find(p => p && String(p.id || "").trim().toLowerCase() === code) ||
    null
  );
}

function computeRelatedProducts(allProducts, target, limit = 8) {
  if (!target || !Array.isArray(allProducts)) return [];
  const tId = String(target.id || "");
  const tCat = String(target.category || "").trim().toLowerCase();
  const tWords = String(target.name || "").toLowerCase().split(/\s+/).filter(w => w.length > 2);

  const others = allProducts.filter(p => p && String(p.id || "") !== tId);
  const scored = others.map((p, idx) => {
    let score = 0;
    const pCat = String(p.category || "").trim().toLowerCase();
    if (tCat && pCat === tCat) score += 100;
    const pName = String(p.name || "").toLowerCase();
    for (const w of tWords) {
      if (pName.includes(w)) score += 10;
    }
    if (p.isHot) score += 2;
    return { p, score, idx };
  });
  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, limit).map(x => x.p);
}

function mergeProductIntoStore(prod, extraList) {
  if (!Array.isArray(storeData.products)) storeData.products = [];
  const upsert = item => {
    if (!item || !item.id) return;
    const idx = storeData.products.findIndex(x => x && x.id === item.id);
    if (idx > -1) storeData.products[idx] = Object.assign({}, storeData.products[idx], item);
    else storeData.products.push(item);
  };
  if (prod) upsert(prod);
  (extraList || []).forEach(upsert);
}

async function initProductLandingPage() {
  const code = getTargetRouteCode();
  const root = $("lpMainRoot");
  if (!root) return;

  if (!code) {
    root.innerHTML = `<div class="lp-empty-box">
      <i class="fa-solid fa-box-open"></i>
      <h3>কোনো প্রোডাক্ট সিলেক্ট করা হয়নি</h3>
      <p>হোমপেজ থেকে আপনার পছন্দের পণ্যটি বেছে নিন।</p>
      <a href="/index.html" class="lp-home-btn"><i class="fa-solid fa-house"></i> হোমপেজে ফিরে যান</a>
    </div>`;
    return;
  }
// ০. আগের পেজ থেকে ক্লিক করা প্রোডাক্টের প্রিভিউ থাকলে মুহূর্তেই দেখানো
  try {
    const rawPrev = sessionStorage.getItem("cm_nav_preview");
    if (rawPrev) {
      const prev = JSON.parse(rawPrev);
      const pCode = String(prev?.sku || prev?.id || "").trim().toLowerCase();
      if (prev && (pCode === code.toLowerCase() || String(prev.id || "").toLowerCase() === code.toLowerCase())) {
        lpProduct = prev;
        renderLandingPageUI();
        renderedFast = true;
      }
    }
  } catch (e) {}
   
  // ১. ডিভাইস ক্যাশ থাকলে দ্রুত চেক করা (শুধু পূর্ণ ডিটেইলস থাকলে সাথে সাথে দেখাবে)
  let renderedFast = false;
  const cached = (typeof idbGet === "function") ? await idbGet("store_data") : null;
  if (cached && Array.isArray(cached.products) && cached.products.length) {
    storeData = normalizeStore(cached);
    applySettings(true);
    const localMatch = findProductByAnyCode(storeData.products, code);
    if (localMatch && (localMatch.spec || (Array.isArray(localMatch.images) && localMatch.images.length))) {
      lpProduct = localMatch;
      lpRelated = computeRelatedProducts(storeData.products, lpProduct, 8);
      renderLandingPageUI();
      renderedFast = true;
    }
  }

  // ২. সার্ভার থেকে মাত্র ওই ১টি প্রোডাক্ট + ৮টি মিল থাকা প্রোডাক্ট দ্রুত আনা (?sku=...)
  try {
    const apiRes = await fetch(`/api/store?sku=${encodeURIComponent(code)}`);
    if (apiRes.ok) {
      const d = await apiRes.json();
      if (d && typeof d === "object") {
        if (d.settings) storeData.settings = Object.assign({}, DEFAULT_STORE.settings, d.settings);
        if (Array.isArray(d.categories) && d.categories.length) storeData.categories = d.categories;
        if (Array.isArray(d.coupons)) storeData.coupons = d.coupons;
        applySettings(true);
        if (typeof renderNavCategoryBar === "function") renderNavCategoryBar();
        if (typeof updateCategoryDropdown === "function") updateCategoryDropdown();

        if (d.product) {
          lpProduct = d.product;
          lpRelated = Array.isArray(d.related) && d.related.length
            ? d.related
            : computeRelatedProducts(storeData.products, lpProduct, 8);
          mergeProductIntoStore(lpProduct, lpRelated);
          hasCloudLoaded = true;
          renderLandingPageUI();
          renderedFast = true;
        }
      }
    }
  } catch (e) {}

  // ৩. ব্যাকআপ হিসেবে Firebase থেকে খোঁজা (যদি API থেকে না পাওয়া যায়)
  if (!renderedFast) {
    try {
      const fbRes = await fetch(`${FB_URL}/store.json?t=${Date.now()}`, { cache: "no-store" });
      if (fbRes.ok) {
        const fbData = await fbRes.json();
        if (fbData && typeof fbData === "object") {
          storeData = normalizeStore(fbData);
          hasCloudLoaded = true;
          applySettings(true);
          lpProduct = findProductByAnyCode(storeData.products, code);
          if (lpProduct) {
            lpRelated = computeRelatedProducts(storeData.products, lpProduct, 8);
            renderLandingPageUI();
            renderedFast = true;
          }
        }
      }
    } catch (e) {}
  }

  if (!renderedFast || !lpProduct) {
    root.innerHTML = `<div class="lp-empty-box">
      <i class="fa-solid fa-triangle-exclamation" style="color:#f59e0b"></i>
      <h3>দুঃখিত! প্রোডাক্টটি পাওয়া যায়নি</h3>
      <p>সম্ভবত প্রোডাক্টটি স্টক আউট হয়েছে বা লিংকটি পরিবর্তিত হয়েছে।</p>
      <a href="/index.html" class="lp-home-btn"><i class="fa-solid fa-store"></i> সব প্রোডাক্ট দেখুন</a>
    </div>`;
    return;
  }

  if (typeof saveRecentlyViewed === "function") saveRecentlyViewed(lpProduct);

  // ৪. সার্চ অটো-সাজেশন ও কার্টের জন্য ব্যাকগ্রাউন্ডে ?fast=1 লোড করা
  if ((storeData.products || []).length < 15) {
    fetch("/api/store?fast=1")
      .then(r => (r.ok ? r.json() : null))
      .then(fd => {
        if (fd && Array.isArray(fd.products)) {
          mergeProductIntoStore(lpProduct, fd.products);
          if (!lpRelated.length) {
            lpRelated = computeRelatedProducts(storeData.products, lpProduct, 8);
            renderRelatedGrid();
          }
          if (typeof renderCart === "function") renderCart();
          if (typeof renderWishlist === "function") renderWishlist();
        }
      })
      .catch(() => {});
  }
}

function renderLandingPageUI() {
  const root = $("lpMainRoot");
  const p = lpProduct;
  if (!root || !p) return;

  const s = getSettings();
  const imgs = getProductImages(p);
  const sz = extractSizes(p);
  lpSize = sz.length ? sz[0] : "";
  lpQty = 1;
  lpCoupon = null;
  lpDeliveryArea = "";

  const disc = p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
  const revs = Array.isArray(p.reviews) ? p.reviews : [];
  const avgRev = revs.length ? (revs.reduce((sum, r) => sum + Number(r.stars || 5), 0) / revs.length).toFixed(1) : null;
  const isW = wishlist.includes(p.id);
  const code = (p.sku || p.id || "").trim();
  const _brand = s.brand || "Chitro Mart bd";
  document.title = `${p.name} — ৳${formatPrice(p.price)} | ${_brand}`;

  const thumbsHtml = imgs.length > 1
    ? `<div class="lp-thumb-strip">${imgs.map((u, i) => `<img src="${u}" alt="${esc(p.name)} ${i + 1}" class="lp-thumb ${i === 0 ? "active" : ""}" onclick="lpSwitchImg(this, '${esc(u).replace(/'/g, "\\'")}')">`).join("")}</div>`
    : "";

  const revHtml = revs.length
    ? `<section class="lp-card-box lp-reviews-wrap">
        <div class="cm-rev-summary">
          <div class="cm-rev-score"><span class="cm-rev-num">${avgRev}</span><div><div style="color:#f59e0b;font-size:14px">★★★★★</div><small style="color:var(--muted);font-size:11.5px">মোট ${revs.length}টি যাচাইকৃত রিভিউ</small></div></div>
          <span class="cm-sc-pill"><i class="fa-solid fa-circle-check"></i> Verified Quality</span>
        </div>
        <div class="cm-rev-grid">${revs.map(r => `<div class="cm-rev-item">
          <div class="cm-rev-top">
            <div class="cm-rev-user"><div class="cm-rev-ava">${esc((r.name || "C").charAt(0).toUpperCase())}</div><div><strong style="font-size:12.5px;color:var(--navy)">${esc(r.name)}</strong><span class="cm-rev-verified"><i class="fa-solid fa-check-double"></i> Verified Buyer</span></div></div>
            <span class="review-stars" style="font-size:12.5px">${"★".repeat(Number(r.stars) || 5)}</span>
          </div>
          <p style="font-size:12.5px;color:#475569;line-height:1.55">${esc(r.text)}</p>
        </div>`).join("")}</div>
      </section>`
    : "";

  const loginNoticeHtml = !currentUser
    ? `<div class="lp-login-alert" id="lpLoginAlertBox">
        <div>
          <b><i class="fa-solid fa-shield-halved"></i> ভুয়া অর্ডার প্রতিরোধে Login প্রয়োজন</b>
          <small>একবার Google বা মোবাইল দিয়ে Login করলেই সাথে সাথে অর্ডার কনফার্ম হবে</small>
        </div>
        <button type="button" class="lp-quick-login-btn" onclick="lpPromptLogin()">Login / Google</button>
      </div>`
    : "";

  root.innerHTML = `
    <nav class="lp-breadcrumb" aria-label="Breadcrumb">
      <a href="/index.html"><i class="fa-solid fa-house"></i> Home</a>
      <span>/</span>
      <a href="/index.html" onclick="sessionStorage.setItem('cm_jump_cat','${esc(p.category || "ALL")}')">${esc(p.category || "Shop")}</a>
      <span>/</span>
      <strong>${esc(p.name)}</strong>
    </nav>

    <section class="lp-hero-grid">
      <!-- বাম পাশ: গ্যালারি ও সম্পূর্ণ বিবরণ -->
      <div class="lp-left-col">
        <div class="lp-card-box lp-gallery-card">
          <div class="lp-badges-top">
            ${disc > 0 ? `<span class="badge-disc">-${disc}% OFF</span>` : ""}
            ${p.isHot ? '<span class="badge-hot">Hot</span>' : ""}
          </div>
          <button type="button" id="lpWishBtn" class="lp-wish-float ${isW ? "active" : ""}" onclick="lpToggleWishlist('${esc(p.id)}')" title="Wishlist"><i class="fa-${isW ? "solid" : "regular"} fa-heart"></i></button>
          <div class="lp-main-img-box" onclick="lpOpenZoom()" title="বড় করে দেখতে ক্লিক করুন">
            <img id="lpMainImg" src="${imgs[0] || ""}" alt="${esc(p.name)}" referrerpolicy="no-referrer" onerror="this.src='https://placehold.co/600x600/f0fdf4/059669?text=CHITRO+MART'">
            <span class="lp-zoom-tag"><i class="fa-solid fa-magnifying-glass-plus"></i> বড় করে দেখুন</span>
          </div>
          ${thumbsHtml}
        </div>

        <div class="lp-card-box lp-details-card">
          <div class="lp-meta-pills">
            <span class="details-cat-pill" style="margin:0">${esc(p.category || "General")}</span>
            ${p.sku ? `<span class="details-cat-pill" style="margin:0;background:#e0f2fe;color:#0369a1">SKU: ${esc(p.sku)}</span>` : ""}
            <button type="button" class="cm-share-pill-btn" onclick="openMasterSharePopup('${esc(p.id)}')"><i class="fa-solid fa-share-nodes"></i> শেয়ার / লিংক কপি</button>
          </div>
          <h1 class="lp-prod-title">${esc(p.name)}</h1>
          ${avgRev ? `<div class="lp-rating-row">★★★★★ <b>${avgRev}</b> <span>(${revs.length}টি রিভিউ)</span></div>` : ""}
          <div class="lp-price-row">
            <span class="lp-cur-price">৳ ${formatPrice(p.price)}</span>
            ${p.oldPrice ? `<span class="lp-old-price">৳ ${formatPrice(p.oldPrice)}</span>` : ""}
            ${disc > 0 ? `<span class="cm-save-badge">🔥 ৳ ${formatPrice(p.oldPrice - p.price)} সাশ্রয়</span>` : ""}
          </div>

          <div class="lp-qty-size-row">
            <div>
              <span class="size-picker-label">পরিমাণ:</span>
              <div class="qty-box">
                <button type="button" onclick="lpChangeQty(-1)">-</button>
                <strong id="lpQtyTop">1</strong>
                <button type="button" onclick="lpChangeQty(1)">+</button>
              </div>
            </div>
            ${sz.length ? `<div style="flex:1"><span class="size-picker-label">সাইজ পছন্দ করুন:</span><div class="size-pills" id="lpSizePills" style="margin:0">${sz.map((sv, i) => `<button type="button" class="size-pill-btn ${i === 0 ? "active" : ""}" onclick="lpSelectSize('${esc(sv)}', this)">${esc(sv)}</button>`).join("")}</div></div>` : ""}
          </div>

          <div class="lp-quick-actions">
            <button type="button" class="lp-btn-scroll-order" onclick="$('lpOrderCard')?.scrollIntoView({behavior:'smooth'})"><i class="fa-solid fa-bolt"></i> এখনই অর্ডার করুন</button>
            <button type="button" class="lp-btn-add-cart" onclick="lpAddToCart()"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>
          </div>

          <div class="lp-spec-wrap">
            <h4><i class="fa-solid fa-list-check" style="color:var(--primary)"></i> পণ্যের সম্পূর্ণ বিবরণ ও বৈশিষ্ট্য:</h4>
            <div class="spec-box" style="margin-bottom:0">${formatDetailsHtml(p.spec || p.shortSpec)}</div>
          </div>

          <div class="cm-trust-strip" style="margin-top:12px">
            <span><i class="fa-solid fa-shield-halved" style="color:#0ea646"></i> ১০০% অরিজিনাল পণ্য</span><span>•</span>
            <span><i class="fa-solid fa-truck-fast" style="color:#0ea646"></i> ৬৪ জেলায় ক্যাশ অন ডেলিভারি</span><span>•</span>
            <span><i class="fa-solid fa-rotate-left" style="color:#0ea646"></i> সহজ এক্সচেঞ্জ সুবিধা</span>
          </div>
        </div>
      </div>

      <!-- ডান পাশ: সরাসরি অর্ডার ফর্ম -->
      <div class="lp-right-col">
        <div class="lp-card-box lp-order-card" id="lpOrderCard">
          <div class="lp-order-head">
            <h3><i class="fa-solid fa-bag-shopping"></i> সরাসরি অর্ডার ফর্ম</h3>
            <span><i class="fa-solid fa-lock"></i> নিরাপদ চেকআউট</span>
          </div>

          ${loginNoticeHtml}

          <form id="lpOrderForm" onsubmit="submitLandingOrder(event)">
            ${!sz.length ? `<div class="form-group"><label>সাইজ / কালার (যদি প্রয়োজন হয়)</label><input type="text" id="lpCustomSize" placeholder="যেমন: M / L / Black"></div>` : ""}

            <div class="form-group">
              <label>আপনার পূর্ণ নাম *</label>
              <input type="text" id="lpName" placeholder="আপনার নাম লিখুন" required>
            </div>
            <div class="form-group">
              <label>মোবাইল নম্বর (১১ ডিজিট) *</label>
              <input type="tel" id="lpPhone" maxlength="11" placeholder="017XXXXXXXX" required>
            </div>

            <span class="size-picker-label">ডেলিভারি ঠিকানা (সারাদেশের ৬৪ জেলা) *</span>
            <div class="addr-grid-2">
              <div class="form-group" style="margin:0">
                <select id="lpDist" onchange="lpOnDistChange()" required><option value="">-- জেলা * --</option></select>
              </div>
              <div class="form-group" style="margin:0">
                <select id="lpThana" onchange="lpOnThanaChange()" required><option value="">-- থানা * --</option></select>
              </div>
            </div>
            <div class="form-group"><input type="text" id="lpArea" placeholder="এলাকা / বাজার / মহল্লা *" oninput="lpSmartDetectAddress()" required></div>
            <div class="form-group"><textarea id="lpAddress" rows="2" placeholder="বাসা / রোড নং / বিস্তারিত ঠিকানা *" oninput="lpSmartDetectAddress()" required></textarea></div>

            <div class="delivery-grid">
              <button type="button" class="del-opt" id="lpDelDhakaBtn" onclick="lpSetDelivery('dhaka')">ঢাকার ভেতরে (৳<span class="lblDhaka">${s.dhakaCharge}</span>)</button>
              <button type="button" class="del-opt" id="lpDelOutBtn" onclick="lpSetDelivery('outside')">ঢাকার বাইরে (৳<span class="lblOutside">${s.outsideCharge}</span>)</button>
            </div>
            <div class="del-auto-note pending" id="lpDelNote"><i class="fa-solid fa-wand-magic-sparkles"></i> জেলা সিলেক্ট করলে ডেলিভারি চার্জ অটো সেট হবে</div>

            <div class="coupon-row">
              <input type="text" id="lpCouponInput" placeholder="কুপন কোড (যদি থাকে)">
              <button type="button" onclick="lpApplyCoupon()">Apply</button>
            </div>

            <div class="cm-pay-list" id="lpPayWrap">
              <div class="cm-pay-card selected" id="lpCardCOD" onclick="lpSetPay('COD')" style="display:${s.enableCOD === "0" ? "none" : "flex"}"><div class="cm-pay-left"><span class="cm-radio"></span> Cash On Delivery</div><span class="cm-pay-badge b-cod">COD</span></div>
              <div class="cm-pay-card" id="lpCardBkash" onclick="lpSetPay('bKash')" style="display:${s.enableBkash === "0" ? "none" : "flex"}"><div class="cm-pay-left"><span class="cm-radio"></span> bKash</div><span class="cm-pay-badge b-bkash">bKash</span></div>
              <div class="cm-pay-card" id="lpCardNagad" onclick="lpSetPay('Nagad')" style="display:${s.enableNagad === "0" ? "none" : "flex"}"><div class="cm-pay-left"><span class="cm-radio"></span> Nagad</div><span class="cm-pay-badge b-nagad">Nagad</span></div>
            </div>

            <div class="pay-instruction-box" id="lpPayBox">
              <strong id="lpPayTitle"></strong>
              <div class="pay-num-row"><strong id="lpMerchantNum">${esc(s.bkash)}</strong><button type="button" class="copy-num-btn" onclick="copyPayNumber(lpPayMethod)">Copy</button></div>
              <div class="form-row">
                <div class="form-group" style="margin:0"><input type="tel" id="lpPayPhone" placeholder="পেমেন্ট নম্বর *"></div>
                <div class="form-group" style="margin:0"><input type="text" id="lpTrxId" placeholder="TrxID *"></div>
              </div>
            </div>

            <div class="bill-summary">
              <div class="bill-row"><span>পণ্যের দাম (<b id="lpBillQty">1</b>টি):</span><span id="lpSubTotal">৳ 0</span></div>
              <div class="bill-row" id="lpDiscRow" style="display:none;color:#16a34a"><span>ছাড়:</span><span id="lpDiscVal">- ৳ 0</span></div>
              <div class="bill-row"><span>ডেলিভারি চার্জ:</span><span id="lpDelCharge">জেলা সিলেক্ট করুন</span></div>
              <div class="bill-row bill-total"><span>সর্বমোট বিল:</span><span id="lpTotalPrice">৳ 0</span></div>
            </div>

            <button type="submit" class="submit-primary-btn lp-submit-btn"><i class="fa-solid fa-check-circle"></i> অর্ডার কনফার্ম করুন</button>
          </form>

          <button type="button" class="cm-wa-order-btn" onclick="lpOrderViaWhatsApp()">
            <i class="fa-brands fa-whatsapp" style="font-size:17px"></i> WhatsApp-এ সরাসরি অর্ডার / কথা বলুন
          </button>
        </div>
      </div>
    </section>

    ${revHtml}

    <section class="lp-related-section" id="relatedProductsSection">
      <div class="section-header">
        <h3>এই জাতীয় আরও প্রোডাক্ট</h3>
        <a href="/index.html" class="view-all">সব প্রোডাক্ট দেখুন <i class="fa-solid fa-arrow-right"></i></a>
      </div>
      <div class="product-grid" id="lpRelatedGrid" style="min-height:auto"></div>
    </section>
  `;

  populateDistSelect("lpDist");
  const defPay = s.enableCOD !== "0" ? "COD" : (s.enableBkash !== "0" ? "bKash" : "Nagad");
  lpSetPay(defPay);
  lpFillUserFields();
  lpUpdateBill();
  renderRelatedGrid();
}

function renderRelatedGrid() {
  const grid = $("lpRelatedGrid");
  if (!grid) return;
  const list = lpRelated && lpRelated.length ? lpRelated : computeRelatedProducts(storeData.products, lpProduct, 8);
  if (!list.length) {
    $("relatedProductsSection")?.style && ($("relatedProductsSection").style.display = "none");
    return;
  }
  grid.innerHTML = list.map(p => {
    const isW = wishlist.includes(p.id), imgs = getProductImages(p), sz = extractSizes(p);
    const disc = p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
    const url = getProductUrl(p);
    const defaultSz = sz.length ? esc(sz[0]) : "";
    return `<div class="product-card cm-fade-in">
      <div class="card-top-badges">${disc > 0 ? `<span class="badge-disc">-${disc}%</span>` : ""}${p.isHot ? '<span class="badge-hot">Hot</span>' : ""}</div>
      <button class="wish-heart-btn ${isW ? "active" : ""}" onclick="toggleWishlist('${esc(p.id)}')" aria-label="Wishlist"><i class="fa-${isW ? "solid" : "regular"} fa-heart"></i></button>
      <a href="${url}" class="product-img" onclick="event.preventDefault();openProductPage('${esc(p.id)}')">
        <img src="${imgs[0] || ""}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.src='https://placehold.co/500x500/f0fdf4/059669?text=CHITRO+MART'">
      </a>
      <h4 class="product-title"><a href="${url}" onclick="event.preventDefault();openProductPage('${esc(p.id)}')">${esc(p.name)}</a></h4>
      <p class="product-short">${esc(getShortHighlight(p))}</p>
      <div class="product-price"><span class="current-price">৳ ${formatPrice(p.price)}</span>${p.oldPrice ? `<span class="old-price">৳ ${formatPrice(p.oldPrice)}</span>` : ""}</div>
      <div class="card-btn-row">
        <button class="btn-add-cart" onclick="addToCart('${esc(p.id)}','${defaultSz}')"><i class="fa-solid fa-cart-shopping"></i> Add to Cart</button>
        <button class="btn-order-now" onclick="openProductPage('${esc(p.id)}')">দেখুন</button>
      </div>
    </div>`;
  }).join("");
}

function lpFillUserFields() {
  if (!currentUser) return;
  if ($("lpLoginAlertBox")) $("lpLoginAlertBox").style.display = "none";
  if ($("lpName") && !$("lpName").value) $("lpName").value = currentUser.name || "";
  if ($("lpPhone") && !$("lpPhone").value) $("lpPhone").value = currentUser.phone || "";
  if (currentUser.savedAddress) {
    const sa = currentUser.savedAddress;
    const distKey = matchDistrictKey(sa.dist || "");
    if (distKey && $("lpDist")) {
      $("lpDist").value = distKey;
      populateThanaSelect(distKey, "lpThana");
      if (sa.thana && [...$("lpThana").options].some(o => o.value === sa.thana)) $("lpThana").value = sa.thana;
      lpApplyAutoDelivery(distKey);
    }
    if (sa.area && $("lpArea") && !$("lpArea").value) $("lpArea").value = sa.area;
    if (sa.full && $("lpAddress") && !$("lpAddress").value) $("lpAddress").value = sa.full;
  }
}

function lpPromptLogin() {
  pendingAfterAuth = () => {
    lpFillUserFields();
    showToast("✅ লগইন সম্পন্ন! এখন অর্ডার কনফার্ম বাটনে চাপ দিন।");
  };
  if (typeof openAuthTab === "function") openAuthTab("loginPane");
  else openModal("authModal");
}

function lpSwitchImg(el, src) {
  if ($("lpMainImg")) $("lpMainImg").src = src;
  document.querySelectorAll(".lp-thumb").forEach(t => t.classList.remove("active"));
  if (el) el.classList.add("active");
}

function lpOpenZoom() {
  const src = $("lpMainImg")?.src;
  if (!src) return;
  const zm = $("cmImgZoomModal"), target = $("cmImgZoomTarget");
  if (zm && target) {
    target.src = src;
    $("overlay")?.classList.add("active");
    zm.classList.add("active");
  }
}

function lpSelectSize(sz, btn) {
  lpSize = sz;
  document.querySelectorAll("#lpSizePills .size-pill-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
}

function lpChangeQty(d) {
  lpQty = Math.max(1, lpQty + d);
  if ($("lpQtyTop")) $("lpQtyTop").textContent = lpQty;
  lpUpdateBill();
}

function lpToggleWishlist(pid) {
  toggleWishlist(pid);
  const btn = $("lpWishBtn");
  if (!btn) return;
  const saved = wishlist.includes(pid);
  btn.classList.toggle("active", saved);
  btn.innerHTML = `<i class="fa-${saved ? "solid" : "regular"} fa-heart"></i>`;
}

function lpAddToCart() {
  if (!lpProduct) return;
  const chosenSize = lpSize || ($("lpCustomSize") ? $("lpCustomSize").value.trim() : "");
  for (let i = 0; i < lpQty; i++) addToCart(lpProduct.id, chosenSize);
  openDrawer("cartDrawer");
}

function lpApplyAutoDelivery(dist) {
  const s = getSettings();
  if (!dist || !BD_GEO[dist]) {
    lpDeliveryArea = "";
    $("lpDelDhakaBtn")?.classList.remove("active");
    $("lpDelOutBtn")?.classList.remove("active");
    if ($("lpDelNote")) {
      $("lpDelNote").className = "del-auto-note pending";
      $("lpDelNote").innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> জেলা সিলেক্ট করলে ডেলিভারি চার্জ অটো সেট হবে';
    }
    lpUpdateBill();
    return;
  }
  const isInside = INSIDE_DHAKA_DISTS.includes(dist);
  lpDeliveryArea = isInside ? "dhaka" : "outside";
  $("lpDelDhakaBtn")?.classList.toggle("active", isInside);
  $("lpDelOutBtn")?.classList.toggle("active", !isInside);
  if ($("lpDelNote")) {
    $("lpDelNote").className = "del-auto-note" + (isInside ? "" : " outside");
    $("lpDelNote").innerHTML = isInside
      ? `<i class="fa-solid fa-circle-check"></i> ${esc(dist)} (${BD_GEO[dist].bn}) — ঢাকার ভেতরে (৳${s.dhakaCharge}) অটো সেট হয়েছে`
      : `<i class="fa-solid fa-truck-fast"></i> ${esc(dist)} (${BD_GEO[dist].bn}) — ঢাকার বাইরে (৳${s.outsideCharge}) অটো সেট হয়েছে`;
  }
  lpUpdateBill();
}

function lpOnDistChange() {
  const dist = $("lpDist")?.value || "";
  populateThanaSelect(dist, "lpThana");
  lpApplyAutoDelivery(dist);
}
function lpOnThanaChange() {
  const dist = $("lpDist")?.value || "";
  if (dist) lpApplyAutoDelivery(dist);
}

function lpSmartDetectAddress() {
  const distEl = $("lpDist"), thanaEl = $("lpThana");
  if (!distEl || !thanaEl) return;
  const txt = `${$("lpArea")?.value || ""} ${$("lpAddress")?.value || ""}`;
  if (!txt.trim()) return;
  if (!distEl.value || INSIDE_DHAKA_DISTS.includes(distEl.value)) {
    for (const item of OUTSIDE_KEYWORDS) {
      if (item.reg.test(txt)) {
        if (distEl.value !== item.dist) {
          distEl.value = item.dist;
          populateThanaSelect(item.dist, "lpThana");
          lpApplyAutoDelivery(item.dist);
        }
        return;
      }
    }
  }
  if (!distEl.value) {
    for (const h of INSIDE_HINTS) {
      if (h.reg.test(txt)) {
        distEl.value = h.dist;
        populateThanaSelect(h.dist, "lpThana");
        if (h.thana && [...thanaEl.options].some(o => o.value === h.thana)) thanaEl.value = h.thana;
        lpApplyAutoDelivery(h.dist);
        return;
      }
    }
  }
}

function lpSetDelivery(a) {
  const dist = $("lpDist")?.value;
  if (!dist) { showToast("আগে উপরের ঘর থেকে আপনার জেলা সিলেক্ট করুন!"); $("lpDist")?.focus(); return; }
  const correct = INSIDE_DHAKA_DISTS.includes(dist) ? "dhaka" : "outside";
  if (a !== correct) {
    showToast(`আপনার সিলেক্ট করা জেলা (${dist}) অনুযায়ী চার্জ অটোমেটিক সেট করা আছে!`);
    lpApplyAutoDelivery(dist);
    return;
  }
  lpDeliveryArea = a;
  $("lpDelDhakaBtn")?.classList.toggle("active", a === "dhaka");
  $("lpDelOutBtn")?.classList.toggle("active", a === "outside");
  lpUpdateBill();
}

function lpApplyCoupon() {
  const code = ($("lpCouponInput")?.value || "").trim();
  const cp = findCoupon(code);
  lpCoupon = cp || null;
  showToast(cp ? `কুপন (${cp.code}) অ্যাপ্লাই হয়েছে!` : "সঠিক কুপন কোড নয়!");
  lpUpdateBill();
}

function lpSetPay(m) {
  lpPayMethod = m;
  const s = getSettings();
  if ($("lpCardCOD")) $("lpCardCOD").className = "cm-pay-card" + (m === "COD" ? " selected" : "");
  if ($("lpCardBkash")) $("lpCardBkash").className = "cm-pay-card" + (m === "bKash" ? " selected" : "");
  if ($("lpCardNagad")) $("lpCardNagad").className = "cm-pay-card" + (m === "Nagad" ? " selected" : "");
  const box = $("lpPayBox");
  if (!box) return;
  if (m === "COD") box.style.display = "none";
  else {
    box.style.display = "block";
    box.className = "pay-instruction-box" + (m === "Nagad" ? " nagad-style" : "");
    if ($("lpPayTitle")) $("lpPayTitle").textContent = `${m} Personal নম্বরে Send Money করুন:`;
    if ($("lpMerchantNum")) $("lpMerchantNum").textContent = m === "bKash" ? s.bkash : s.nagad;
  }
}

function lpUpdateBill() {
  if (!lpProduct) return;
  const s = getSettings();
  const sub = Number(lpProduct.price || 0) * lpQty;
  const disc = calcCouponDiscount(sub, lpCoupon);
  const hasArea = lpDeliveryArea === "dhaka" || lpDeliveryArea === "outside";
  const del = hasArea ? (lpDeliveryArea === "dhaka" ? Number(s.dhakaCharge) : Number(s.outsideCharge)) : 0;
  if ($("lpBillQty")) $("lpBillQty").textContent = lpQty;
  if ($("lpSubTotal")) $("lpSubTotal").textContent = "৳ " + formatPrice(sub);
  if ($("lpDiscRow")) $("lpDiscRow").style.display = disc > 0 ? "flex" : "none";
  if ($("lpDiscVal")) $("lpDiscVal").textContent = "- ৳ " + formatPrice(disc);
  if ($("lpDelCharge")) $("lpDelCharge").textContent = hasArea ? "৳ " + formatPrice(del) : "জেলা সিলেক্ট করুন";
  if ($("lpTotalPrice")) $("lpTotalPrice").textContent = "৳ " + formatPrice(sub - disc + del);
}

async function submitLandingOrder(e) {
  e.preventDefault();
  if (!lpProduct) return;

  // ভুয়া অর্ডার রোধে Login বাধ্যতামূলক
  if (!currentUser) {
    pendingAfterAuth = () => {
      lpFillUserFields();
      showToast("✅ লগইন হয়েছে! এখন 'অর্ডার কনফার্ম করুন' বাটনে চাপ দিন।");
    };
    showToast("ভুয়া অর্ডার রোধে অর্ডার করতে আগে Login / Google Sign In করুন!");
    if (typeof openAuthTab === "function") openAuthTab("loginPane");
    else openModal("authModal");
    return;
  }

  lpSmartDetectAddress();
  const name = ($("lpName")?.value || "").trim();
  const phone = ($("lpPhone")?.value || "").trim();
  const dist = ($("lpDist")?.value || "").trim();
  const thana = ($("lpThana")?.value || "").trim();
  const area = ($("lpArea")?.value || "").trim();
  const house = ($("lpAddress")?.value || "").trim();

  if (!name) { $("lpName")?.focus(); return showToast("আপনার পূর্ণ নাম লিখুন!"); }
  const pChk = (typeof validateBdRealPhone === "function")
    ? validateBdRealPhone(phone)
    : (/^01[3-9]\d{8}$/.test(phone) ? { ok: true, phone } : { ok: false, msg: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন!" });
  if (!pChk.ok) { $("lpPhone")?.focus(); return showToast(pChk.msg); }
  if (!dist) { $("lpDist")?.focus(); return showToast("আপনার জেলা সিলেক্ট করুন!"); }
  if (!thana) { $("lpThana")?.focus(); return showToast("আপনার থানা / উপজেলা সিলেক্ট করুন!"); }
  if (!area) { $("lpArea")?.focus(); return showToast("এলাকা / বাজার / মহল্লার নাম লিখুন!"); }
  if (!house) { $("lpAddress")?.focus(); return showToast("বাসা / রোড নং লিখুন!"); }

  const isInside = INSIDE_DHAKA_DISTS.includes(dist);
  const s = getSettings();
  let payInfo = "Cash On Delivery";
  if (lpPayMethod !== "COD") {
    const sp = ($("lpPayPhone")?.value || "").trim(), trx = ($("lpTrxId")?.value || "").trim();
    if (!sp || !trx) return showToast(`আপনার ${lpPayMethod} নম্বর এবং TrxID দিন!`);
    payInfo = `${lpPayMethod} (${lpPayMethod === "bKash" ? s.bkash : s.nagad}) | Sender: ${sp} | TrxID: ${trx}`;
  }

  const chosenSize = lpSize || ($("lpCustomSize") ? $("lpCustomSize").value.trim() : "");
  const address = `${house}, ${area}, ${thana}, ${dist}`;
  const sub = Number(lpProduct.price || 0) * lpQty;
  const disc = calcCouponDiscount(sub, lpCoupon);
  const del = isInside ? Number(s.dhakaCharge) : Number(s.outsideCharge);
  const total = sub - disc + del;
  const areaTxt = isInside ? "ঢাকার ভেতরে" : "ঢাকার বাইরে";
  const ordId = "CM-" + Math.floor(100000 + Math.random() * 900000);
  const nowStr = new Date().toLocaleString("bn-BD");
  const skuTag = (lpProduct.sku ? " | SKU: " + lpProduct.sku : "") + " | ID: " + lpProduct.id;
  const itemTxt = `${lpProduct.name}${chosenSize ? ` [${chosenSize}]` : ""} x${lpQty}${skuTag}`;

  const orderObj = {
    orderId: ordId,
    items: itemTxt,
    sku: lpProduct.sku || "",
    qty: lpQty,
    subtotal: sub,
    discount: disc,
    coupon: lpCoupon ? lpCoupon.code : "",
    deliveryFee: del,
    total,
    area: areaTxt,
    district: dist,
    thana,
    payment: payInfo,
    customerName: name,
    customerPhone: pChk.phone,
    address,
    status: "Pending",
    time: nowStr,
    currentLocation: "অর্ডার গ্রহণ করা হয়েছে (ভেরিফিকেশন চলছে)",
    courier: "",
    trackingCode: "",
    trackingHistory: [{ status: "Pending", location: "CHITRO MART BD Order Desk", note: "অর্ডার সফলভাবে জমা হয়েছে", time: nowStr }]
  };

  await saveOrderToFirebase(orderObj);
  const waMsg = `*নতুন অর্ডার (#${ordId})*\n\n🛍️ *পণ্য:* ${itemTxt}\n💵 দাম: ৳${formatPrice(sub)}${disc > 0 ? `\n🎟️ কুপন (${lpCoupon.code}): -৳${formatPrice(disc)}` : ""}\n🚚 ডেলিভারি (${areaTxt}): ৳${formatPrice(del)}\n💰 *সর্বমোট: ৳${formatPrice(total)}*\n💳 *পেমেন্ট:* ${payInfo}\n\n👤 নাম: ${name}\n📞 ফোন: ${pChk.phone}\n📍 ঠিকানা: ${address}`;
  showOrderReceipt(orderObj, waMsg);
}

function lpOrderViaWhatsApp() {
  if (!lpProduct) return;
  const chosenSize = lpSize || ($("lpCustomSize") ? $("lpCustomSize").value.trim() : "");
  const code = (lpProduct.sku || lpProduct.id || "").trim();
  const url = `${location.origin}/p/${encodeURIComponent(code)}`;
  const msg = `আসসালামু আলাইকুম! আমি এই পণ্যটি অর্ডার করতে চাই:\n📦 পণ্য: ${lpProduct.name}\n🏷️ দাম: ৳ ${formatPrice(lpProduct.price)}\n🔢 পরিমাণ: ${lpQty}টি${chosenSize ? `\n📏 সাইজ: ${chosenSize}` : ""}${lpProduct.sku ? `\n🔖 SKU: ${lpProduct.sku}` : ""}\n🔗 লিংক: ${url}`;
  window.open(`${getWaLink()}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

window.addEventListener("DOMContentLoaded", () => {
  initProductLandingPage();
});
