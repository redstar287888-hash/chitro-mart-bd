/* =========================================================
   CHITRO MART BD — Storefront Engine, 20x20 Loader, Search & Share (js/store.js)
   ========================================================= */

const IDB_NAME = "cm_progressive_db_v4";
const IDB_STORE = "store_cache";
const PAGE_SIZE = 20;
let renderedCount = PAGE_SIZE;
let autoScrollObserver = null;
let isLoadingNext = false;

/* 1. IndexedDB Cache Helpers */
function openIdb() {
    return new Promise(resolve => {
        if (!window.indexedDB) return resolve(null);
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = e => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
        };
        req.onsuccess = e => resolve(e.target.result);
        req.onerror = () => resolve(null);
    });
}
async function idbGet(key) {
    const db = await openIdb();
    if (!db) return null;
    return new Promise(resolve => {
        try {
            const tx = db.transaction(IDB_STORE, "readonly");
            const req = tx.objectStore(IDB_STORE).get(key);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
        } catch (e) { resolve(null); }
    });
}
async function idbSet(key, val) {
    const db = await openIdb();
    if (!db) return;
    try {
        const tx = db.transaction(IDB_STORE, "writewrite" === "writewrite" ? "readwrite" : "readwrite");
        tx.objectStore(IDB_STORE).put(val, key);
    } catch (e) {}
}

/* 2. Store Normalization & Cloud Loader (No Double-Loading) */
function normalizeStore(d) {
    const out = structuredClone(DEFAULT_STORE);
    out.updatedAt = d.updatedAt || 0;
    out.settings = Object.assign({}, DEFAULT_STORE.settings, d.settings || {});
    const sl = toArr(d.slides); out.slides = sl.length ? sl : structuredClone(DEFAULT_SLIDES);
    const cats = toArr(d.categories); out.categories = cats.length ? cats : structuredClone(DEFAULT_STORE.categories);
    out.products = toArr(d.products, []);
    out.coupons = toArr(d.coupons, []);
    return out;
}

async function trackVisitor() {
    if (sessionStorage.getItem('cm_vis')) return;
    sessionStorage.setItem('cm_vis', '1');
    try {
        const r = await fetch(`${FB_URL}/visitors.json`, { cache: 'no-store' });
        const cur = Number(await r.json()) || 0;
        await fetch(`${FB_URL}/visitors.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cur + 1) });
    } catch (e) {}
}

 

/* 3. Apply CMS Settings */
function applySettings(skipSlides = false) {
    try {
        const s = getSettings(), waUrl = getWaLink(), docEl = document.documentElement;
        const _t = s.pageTitle || s.brand || 'Chitro Mart bd';
      document.title = /trusted shop/i.test(_t) ? _t : `${_t} — Trusted Shop Bangladesh`;
        if ($('metaAppTitle')) $('metaAppTitle').content = s.brand;
        if ($('metaThemeColor')) $('metaThemeColor').content = s.themeColor || '#0ea646';
        if (hasCloudLoaded) generateShortcutManifest(s.brand, s.themeColor || '#0ea646');

        docEl.style.setProperty('--primary', s.themeColor || '#0ea646');
        docEl.style.setProperty('--navy', s.navyColor || '#07131f');
        docEl.style.setProperty('--bright', s.brightColor || '#1fd161');
        if ($('dynamicCustomCss')) $('dynamicCustomCss').textContent = s.customCss || '';

        docEl.classList.toggle('cm-maint', s.maintOn === '1');
        docEl.classList.toggle('cm-no-top', s.topOn === '0');
        docEl.classList.toggle('cm-no-slider', s.showSlider === '0');
        docEl.classList.toggle('cm-no-cats', s.showCats === '0');
        docEl.classList.toggle('cm-no-promo', s.showPromo === '0');
        docEl.classList.toggle('cm-no-flash', s.flashOn === '0');
        docEl.classList.toggle('cm-no-news', s.showNewsletter === '0');

        if ($('customNoticeBanner')) {
            if (s.noticeOn === '1' && s.noticeText) { $('customNoticeBanner').style.display = 'block'; $('customNoticeBanner').innerHTML = s.noticeText; }
            else $('customNoticeBanner').style.display = 'none';
        }let __cmSyncing = false;
async function fetchLatestCloudStore() {
    try {
        const fbRes = await fetch(`${FB_URL}/store.json?t=${Date.now()}`, { cache: "no-store" });
        if (fbRes.ok) {
            const fbData = await fbRes.json();
            if (fbData && typeof fbData === "object") return fbData;
        }
    } catch (e) {}
    try {
        const apiRes = await fetch(`/api/store?t=${Date.now()}`, { cache: "no-store" });
        if (apiRes.ok) {
            const apiData = await apiRes.json();
            if (apiData && typeof apiData === "object") return apiData;
        }
    } catch (e) {}
    return null;
}

async function syncStoreLive(forceApply = false) {
    if (__cmSyncing) return;
    __cmSyncing = true;
    try {
        const fullData = await fetchLatestCloudStore();
        if (fullData && typeof fullData === "object") {
            const nextStore = normalizeStore(fullData);
            const slidesChanged = JSON.stringify(nextStore.slides) !== JSON.stringify(storeData.slides);
            const itemsChanged = JSON.stringify(nextStore.products) !== JSON.stringify(storeData.products) ||
                                 JSON.stringify(nextStore.categories) !== JSON.stringify(storeData.categories) ||
                                 JSON.stringify(nextStore.coupons) !== JSON.stringify(storeData.coupons);
            const settingsChanged = JSON.stringify(nextStore.settings) !== JSON.stringify(storeData.settings);

            if (forceApply || slidesChanged || itemsChanged || settingsChanged) {
                storeData = nextStore;
                hasCloudLoaded = true;
                try { localStorage.setItem('chitro_store_v8', JSON.stringify(storeData)); } catch (e) {}
                await idbSet("store_data", storeData);
                if (forceApply || settingsChanged || slidesChanged) applySettings(!slidesChanged && !forceApply);
                if (forceApply || itemsChanged) renderAll();
            }
        }
    } catch (e) {}
    hasCloudLoaded = true;
    __cmSyncing = false;
}

async function loadStoreFromCloud() {
    let shownInitial = false;
    const cachedIdb = await idbGet("store_data");
    if (cachedIdb && cachedIdb.products?.length) {
        storeData = normalizeStore(cachedIdb);
        hasCloudLoaded = true;
        hasCachedStore = true;
        shownInitial = true;
        applySettings(true);
        renderAll();
    }

    if (!shownInitial) {
        try {
            const fastRes = await fetch(`/api/store?fast=1&t=${Date.now()}`, { cache: "no-store" });
            if (fastRes.ok) {
                const fastData = await fastRes.json();
                if (fastData && fastData.products?.length) {
                    storeData = normalizeStore(fastData);
                    hasCloudLoaded = true;
                    shownInitial = true;
                    applySettings(true);
                    renderAll();
                }
            }
        } catch (e) {}
    }

    await syncStoreLive(!shownInitial);

    if (!window.__cmLiveSyncBound) {
        window.__cmLiveSyncBound = true;
        document.addEventListener('visibilitychange', () => { if (!document.hidden) syncStoreLive(false); });
        window.addEventListener('focus', () => syncStoreLive(false));
        setInterval(() => { if (!document.hidden) syncStoreLive(false); }, 10000);
        window.addEventListener('storage', (e) => {
            if (e.key === 'chitro_store_v8' && e.newValue) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    if (parsed && typeof parsed === 'object') {
                        storeData = normalizeStore(parsed);
                        applySettings(false);
                        renderAll();
                    }
                } catch (err) {}
            }
        });
    }
}
        if ($('topBarBox')) $('topBarBox').style.display = s.topOn === '0' ? 'none' : 'block';
        if ($('topAnnouncement')) $('topAnnouncement').innerHTML = `${esc(s.topMsg)} <i class="fa-solid fa-heart" style="color:#ef4444"></i>`;
        const tb = (s.topBadges || 'Premium Quality, Safe Shopping, Fast Delivery (64 Districts)').split(',').map(x => x.trim());
        if ($('topB1')) $('topB1').textContent = tb[0] || 'Premium Quality';
        if ($('topB2')) $('topB2').textContent = tb[1] || 'Safe Shopping';
        if ($('topB3')) $('topB3').textContent = tb[2] || 'Fast Delivery (64 Districts)';

        ['brandTitleHeader', 'brandTitleFooter', 'brandCopy', 'maintBrandTitle', 'authFootBrand', 'cmWbBrand', 'cmThanksBrand'].forEach(id => {
            if ($(id)) $(id).textContent = s.brand;
        });
        if ($('authBrandBadge')) $('authBrandBadge').textContent = `${s.brand} Account`;
        ['brandTagHeader', 'brandTagFooter'].forEach(id => { if ($(id)) $(id).textContent = s.tagline; });
        if ($('maintMsgView')) $('maintMsgView').textContent = s.maintMsg;

        ['waHelpHeaderBtn', 'waHelpFooterBtn', 'floatWaBtn', 'navContactWa', 'footContactWa', 'maintWaBtn'].forEach(id => { if ($(id)) $(id).href = waUrl; });
        if ($('fbFooterLink')) $('fbFooterLink').href = s.facebook || '#';
        if ($('fbFooterBtn')) $('fbFooterBtn').href = s.facebook || '#';
        if ($('igFooterLink')) $('igFooterLink').href = s.instagram || '#';
        if ($('ytFooterLink')) $('ytFooterLink').href = s.youtube || '#';
        if ($('ttFooterLink')) $('ttFooterLink').href = s.tiktok || '#';
       if ($('topFbLink')) $('topFbLink').href = s.facebook || '#';
      if ($('topYtLink')) $('topYtLink').href = s.youtube || '#';
      if ($('topTtLink')) $('topTtLink').href = s.tiktok || '#';

        if ($('heroSliderSection')) $('heroSliderSection').style.display = s.showSlider === '0' ? 'none' : 'block';
        if ($('categories-section')) $('categories-section').style.display = s.showCats === '0' ? 'none' : 'block';
        if ($('promo-section')) $('promo-section').style.display = s.showPromo === '0' ? 'none' : 'grid';
        if ($('newsletterCol')) $('newsletterCol').style.display = s.showNewsletter === '0' ? 'none' : 'block';
        if ($('flashBarBox')) $('flashBarBox').style.display = s.flashOn === "0" ? "none" : "flex";
        if ($('flashTextLabel')) $('flashTextLabel').textContent = s.flashText;

        if ($('pr1Title')) $('pr1Title').textContent = s.promo1Title; if (s.promo1Img && $('pr1Img')) { $('pr1Img').src = s.promo1Img; $('pr1Img').alt = `${s.promo1Title} - ${s.brand}`; }
        if ($('pr2Title')) $('pr2Title').textContent = s.promo2Title; if (s.promo2Img && $('pr2Img')) { $('pr2Img').src = s.promo2Img; $('pr2Img').alt = `${s.promo2Title} - ${s.brand}`; }
        if ($('pr3Title')) $('pr3Title').textContent = s.promo3Title; if (s.promo3Img && $('pr3Img')) { $('pr3Img').src = s.promo3Img; $('pr3Img').alt = `${s.promo3Title} - ${s.brand}`; }

        document.querySelectorAll('.lblDhaka').forEach(e => e.textContent = s.dhakaCharge);
        document.querySelectorAll('.lblOutside').forEach(e => e.textContent = s.outsideCharge);

        let pb = '<span>Payment Methods:</span>';
        if (s.enableBkash !== '0') pb += '<span class="pay-badge b-bkash">bKash</span>';
        if (s.enableNagad !== '0') pb += '<span class="pay-badge b-nagad">Nagad</span>';
        if (s.enableCOD !== '0') pb += '<span class="pay-badge b-cod">Cash On Delivery</span>';
        if ($('footerPayBadges')) $('footerPayBadges').innerHTML = pb;

        ['dCardCOD', 'cCardCOD'].forEach(id => { if ($(id)) $(id).style.display = s.enableCOD === '0' ? 'none' : 'flex'; });
        ['dCardBkash', 'cCardBkash'].forEach(id => { if ($(id)) $(id).style.display = s.enableBkash === '0' ? 'none' : 'flex'; });
        ['dCardNagad', 'cCardNagad'].forEach(id => { if ($(id)) $(id).style.display = s.enableNagad === '0' ? 'none' : 'flex'; });
        if ((cartPayMethod === 'COD' && s.enableCOD === '0') || (cartPayMethod === 'bKash' && s.enableBkash === '0') || (cartPayMethod === 'Nagad' && s.enableNagad === '0')) {
            if (typeof setCartPay === 'function') setCartPay(s.enableCOD !== '0' ? 'COD' : (s.enableBkash !== '0' ? 'bKash' : 'Nagad'));
        }

        if ($('maintOverlay')) $('maintOverlay').classList.toggle('active', s.maintOn === '1');
        if (!skipSlides) renderSlides();
        if (typeof updateStoreAccessUI === 'function') updateStoreAccessUI();
    } catch (err) { console.error(err); }
}

function checkOfferPopup() {
    const s = getSettings();
    if (s.popupOn !== '1' || sessionStorage.getItem('cm_pop_seen')) return;
    sessionStorage.setItem('cm_pop_seen', '1');
    $('offerPopTitle').textContent = s.popupTitle || 'বিশেষ অফার!';
    $('offerPopSub').textContent = s.popupSub || '';
    if (s.popupImg) { $('offerPopImg').src = s.popupImg; $('offerPopImg').alt = s.popupTitle || 'Special Offer Banner - CHITRO MART BD'; $('offerPopImg').style.display = 'block'; }
    else $('offerPopImg').style.display = 'none';
    if (s.popupCoupon) { $('offerPopCouponBox').style.display = 'block'; $('offerPopCode').textContent = s.popupCoupon; }
    else $('offerPopCouponBox').style.display = 'none';
    openModal('offerPopupModal');
}

/* 4. Hero Slider & Flash Sale Timer */
function formatSlideTitle(t) { return esc(t).replace(/\[([^\]]+)\]/g, '<span>$1</span>'); }
 let activeQuickTab = 'all';

function renderSlides() {
    const wrap = $('heroSliderSection'); if (!wrap) return;
    const slides = storeData.slides || DEFAULT_SLIDES;
    const collages = [
        ['https://images.unsplash.com/photo-1521335629791-ce4aec67dd15?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=300&q=80'],
        ['https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1605236453806-6ff36851218e?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=300&q=80'],
        ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80'],
        ['https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=300&q=80'],
        ['https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=300&q=80','https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=300&q=80']
    ];
    if (currentSlide >= slides.length) currentSlide = 0;
    const html = slides.map((sl, idx) => {
        const isFirst = idx === currentSlide;
        const imgAttrs = isFirst ? 'loading="eager" fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
        const colAttrs = isFirst ? 'loading="eager" decoding="async"' : 'loading="lazy" decoding="async"';
        const altBase = esc(sl.badge || 'CHITRO MART BD');
        return `<div class="hero-slide slide-bg-${idx % 5} ${isFirst ? 'active' : ''}">
            <div class="hero-content">
                <div class="welcome-badge"><i class="fa-solid fa-tag" style="color:#facc15"></i> ${esc(sl.badge)}</div>
                <h2>${formatSlideTitle(sl.title)}</h2><p>${esc(sl.sub)}</p>
                <button class="shop-now-btn" onclick="handleHeroShopBtn()">${esc(sl.btn || 'Shop Now')} <i class="fa-solid fa-arrow-right"></i></button>
                <div class="hero-features"><span><i class="fa-regular fa-circle-check"></i> Best Quality Products</span><span>|</span><span>Affordable Price</span><span>|</span><span>Trusted Store</span></div>
            </div>
            <div class="hero-right">
                <div class="hero-model-box"><img src="${esc(sl.img)}" alt="${altBase} - Featured Collection" class="hero-model-img" ${imgAttrs}></div>
                <div class="hero-gadgets-collage">${collages[idx % 5].map((u, ci) => `<img src="${u}" alt="${altBase} Product ${ci + 1}" class="hg-item" ${colAttrs}>`).join('')}</div>
            </div>
        </div>`;
    }).join('');
    const dots = `<div class="slider-dots">${slides.map((_, i) => `<button class="dot-btn ${i === currentSlide ? 'active' : ''}" onclick="goToSlide(${i})" aria-label="Slide ${i + 1}"></button>`).join('')}</div>`;
    wrap.innerHTML = html + `<button class="slider-arrow arrow-prev" onclick="moveSlide(-1)" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button class="slider-arrow arrow-next" onclick="moveSlide(1)" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>` + dots;
}
function handleHeroShopBtn() { $('products-section')?.scrollIntoView({ behavior: 'smooth' }); }
function startSlider() { clearInterval(slideTimer); slideTimer = setInterval(() => moveSlide(1), 5000); }
function moveSlide(d) { const s = document.querySelectorAll('.hero-slide'); if (!s.length) return; goToSlide((currentSlide + d + s.length) % s.length); }
function goToSlide(i) {
    document.querySelectorAll('.hero-slide,.dot-btn').forEach(e => e.classList.remove('active', 'anim-fade'));
    currentSlide = i;
    const slides = document.querySelectorAll('.hero-slide'), dots = document.querySelectorAll('.dot-btn');
    if (slides[i]) slides[i].classList.add('active', 'anim-fade');
    if (dots[i]) dots[i].classList.add('active');
    startSlider();
}
function startFlashTimer() {
    const tick = () => {
        const s = getSettings();
        const diff = s.flashEnd ? Math.max(0, Math.floor((new Date(s.flashEnd).getTime() - Date.now()) / 1000)) : (86400 - (new Date().getHours() * 3600 + new Date().getMinutes() * 60 + new Date().getSeconds()));
        if ($('tHrs')) $('tHrs').textContent = String(Math.floor(diff / 3600)).padStart(2, '0');
        if ($('tMin')) $('tMin').textContent = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
        if ($('tSec')) $('tSec').textContent = String(diff % 60).padStart(2, '0');
    };
    tick(); setInterval(tick, 1000);
}

/* 5. Categories, Nav Capsule & 20x20 Progressive Products Render */
function renderNavCategoryBar() {
    const bar = $('navCategoryCapsule'); if (!bar) return;
    const cats = (storeData.categories || []).slice(0, 6);
    bar.innerHTML = cats.map((cat, idx) =>
        `${idx > 0 ? '<span class="cm-nav-sep">|</span>' : ''}<button type="button" class="cm-nav-cat-item ${activeCategory === cat.name ? 'active' : ''}" onclick="filterByCategory('${esc(cat.name)}')"><img src="${cat.image}" alt="" loading="eager"><span>${esc(cat.name)}</span></button>`
    ).join('');
}

function renderAll() {
    renderNavCategoryBar();
    renderCategories();
    renderProducts();
    if (typeof renderCart === 'function') renderCart();
    if (typeof renderWishlist === 'function') renderWishlist();
    updateCategoryDropdown();
}

function renderCategories() {
    const c = $('categoryContainer'); if (!c) return;
    const pastels = ['#fce7f3', '#e0f2fe', '#ffedd5', '#dcfce7', '#fef3c7', '#ede9fe', '#fee2e2', '#e0e7ff'];
    c.innerHTML = storeData.categories.length
        ? storeData.categories.map((cat, idx) => `<div class="category-card ${activeCategory === cat.name ? 'active-cat' : ''}" onclick="filterByCategory('${esc(cat.name)}')"><div class="cat-img-circle" style="background:${pastels[idx % pastels.length]}"><img src="${cat.image}" alt="${esc(cat.name)} - CHITRO MART BD" loading="eager" decoding="async"></div><h4>${esc(cat.name)}</h4></div>`).join('')
        : '<div class="empty-state">কোনো ক্যাটাগরি নেই</div>';
}

function setQuickProductTab(mode, btn) {
    activeQuickTab = mode;
    document.querySelectorAll('.cm-qtab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderedCount = PAGE_SIZE;
    renderProducts();
}

function openExtraDiscount() {
    const s = getSettings();
    if (s.popupTitle || s.popupCoupon) {
        $('offerPopTitle').textContent = s.popupTitle || 'বিশেষ ডিসকাউন্ট অফার!';
        $('offerPopSub').textContent = s.popupSub || 'সীমিত সময়ের জন্য সেরা সব পণ্যে বিশেষ ছাড় চলছে!';
        if (s.popupImg) { $('offerPopImg').src = s.popupImg; $('offerPopImg').style.display = 'block'; }
        else $('offerPopImg').style.display = 'none';
        if (s.popupCoupon) { $('offerPopCouponBox').style.display = 'block'; $('offerPopCode').textContent = s.popupCoupon; }
        else $('offerPopCouponBox').style.display = 'none';
        openModal('offerPopupModal');
    } else {
        setQuickProductTab('trending', document.querySelector('.cm-qtab'));
        $('products-section')?.scrollIntoView({ behavior: 'smooth' });
        showToast('🔥 ডিসকাউন্ট ও ট্রেন্ডিং পণ্যগুলো দেখানো হচ্ছে!');
    }
}

function renderProducts() {
    const c = $('productContainer'); if (!c) return;
    if (!storeData.products.length) {
        if (!hasCloudLoaded) return;
        c.innerHTML = `<div class="empty-state"><i class="fa-solid fa-box-open" style="font-size:34px;margin-bottom:8px"></i><p>এখনো কোনো প্রোডাক্ট পাবলিশ করা হয়নি!</p></div>`;
        return;
    }
    const q = ($('searchInput')?.value || '').trim().toLowerCase();
    let list = storeData.products.filter(p =>
        (activeCategory === 'ALL' || p.category === activeCategory) &&
        ((p.name || '').toLowerCase().includes(q) || (p.spec || '').toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.id || '').toLowerCase().includes(q))
    );
    const sv = $('sortSelect')?.value || 'newest';
    if (sv === 'low') list = [...list].sort((a, b) => a.price - b.price);
    else if (sv === 'high') list = [...list].sort((a, b) => b.price - a.price);
    else if (activeQuickTab === 'trending') {
        list = [...list].sort((a, b) => {
            const da = (a.oldPrice && a.oldPrice > a.price) ? 1 : 0;
            const db = (b.oldPrice && b.oldPrice > b.price) ? 1 : 0;
            return ((b.isHot ? 2 : 0) + db) - ((a.isHot ? 2 : 0) + da);
        });
    } else if (activeQuickTab === 'bestseller') {
        list = [...list].sort((a, b) => ((b.reviews || []).length - (a.reviews || []).length) || ((b.isHot ? 1 : 0) - (a.isHot ? 1 : 0)));
    }

    if (!list.length) {
        c.innerHTML = `<div class="empty-state"><p>কোনো পণ্য পাওয়া যায়নি।</p><button class="empty-action-btn" onclick="resetFilter()">সব দেখুন</button></div>`;
        return;
    }

    const displayList = list.slice(0, renderedCount);
    c.innerHTML = displayList.map((p, idx) => {
        const isW = wishlist.includes(p.id), sz = extractSizes(p), imgs = getProductImages(p);
        const disc = (p.oldPrice && p.oldPrice > p.price) ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;
        const revs = p.reviews || [], avg = revs.length ? (revs.reduce((s, r) => s + Number(r.stars), 0) / revs.length).toFixed(1) : null;
        const autoAlt = esc(`${p.name || 'Product'}${p.category ? ' - ' + p.category : ''} - CHITRO MART BD`);
        const defaultSz = sz.length ? esc(sz[0]) : '';

        return `<div class="product-card cm-fade-in">
            <div class="card-top-badges">${disc > 0 ? `<span class="badge-disc">-${disc}%</span>` : ''}${p.isHot ? '<span class="badge-hot">Hot</span>' : ''}</div>
            <button class="wish-heart-btn ${isW ? 'active' : ''}" onclick="toggleWishlist('${p.id}')" aria-label="Add to Wishlist"><i class="fa-${isW ? 'solid' : 'regular'} fa-heart"></i></button>
            <div class="product-img" onclick="openDetailsModal('${p.id}')">
                <img src="${imgs[0] || ''}" alt="${autoAlt}" referrerpolicy="no-referrer" loading="${idx < 6 ? 'eager' : 'lazy'}" ${idx < 4 ? 'fetchpriority="high"' : ''} decoding="async" onerror="this.src='https://placehold.co/500x500/f0fdf4/059669?text=CHITRO+MART'">
                ${imgs.length > 1 ? `<span class="multi-img-badge">${imgs.length} ছবি</span>` : ''}
            </div>
            <h4 class="product-title" onclick="openDetailsModal('${p.id}')">${esc(p.name)}</h4>
            <p class="product-short">${esc(getShortHighlight(p))}</p>
            ${avg ? `<div class="card-rating">★★★★★ <b>${avg}</b> <span>(${revs.length})</span></div>` : ''}
            ${sz.length ? `<div class="card-size-tags">${sz.map(s => `<span class="size-mini-tag">${esc(s)}</span>`).join('')}</div>` : ''}
            <div class="product-price"><span class="current-price">৳ ${formatPrice(p.price)}</span>${p.oldPrice ? `<span class="old-price">৳ ${formatPrice(p.oldPrice)}</span>` : ''}</div>
            <div class="card-btn-row"><button class="btn-add-cart" onclick="addToCart('${p.id}','${defaultSz}')"><i class="fa-solid fa-cart-shopping"></i> Add to Cart</button><button class="btn-order-now" onclick="openOrderModal('${p.id}')" title="Quick Order"><i class="fa-solid fa-bolt"></i></button></div></div>`;
    }).join('');

    if (list.length > renderedCount) {
        c.innerHTML += `<div class="cm-auto-loader-wrap" id="cmAutoSentinel"><i class="fa-solid fa-circle-notch fa-spin cm-auto-spin"></i><span class="cm-auto-txt">আরও পণ্য লোড হচ্ছে... (${displayList.length} / ${list.length})</span></div>`;
        setupAutoScrollObserver();
    }
}

function setupAutoScrollObserver() {
    if (autoScrollObserver) autoScrollObserver.disconnect();
    const target = $('cmAutoSentinel'); if (!target) return;
    autoScrollObserver = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && !isLoadingNext) {
            isLoadingNext = true;
            setTimeout(() => { renderedCount += PAGE_SIZE; renderProducts(); isLoadingNext = false; }, 60);
        }
    }, { rootMargin: "450px" });
    autoScrollObserver.observe(target);
}

function filterByCategory(c) { renderedCount = PAGE_SIZE; activeCategory = c; $('productSectionTitle').textContent = c === 'ALL' ? 'Featured Products' : c; $('catDropdown').classList.remove('show'); renderCategories(); renderProducts(); $('products-section').scrollIntoView({ behavior: 'smooth' }); }
function resetFilter() { renderedCount = PAGE_SIZE; activeCategory = 'ALL'; if ($('searchInput')) $('searchInput').value = ''; if ($('sortSelect')) $('sortSelect').value = 'newest'; if ($('productSectionTitle')) $('productSectionTitle').textContent = 'Featured Products'; renderCategories(); renderProducts(); }
function handleSearchInput() { renderedCount = PAGE_SIZE; renderProducts(); }
function updateCategoryDropdown() { if ($('catDropdown')) $('catDropdown').innerHTML = `<a href="#" onclick="filterByCategory('ALL')">All Products</a>` + storeData.categories.map(c => `<a href="#" onclick="filterByCategory('${esc(c.name)}')">${esc(c.name)}</a>`).join(''); }
function toggleCatMenu() { $('catDropdown')?.classList.toggle('show'); }

/* 6. Product Details Modal + Zoom + Share + 1-Click WhatsApp */
function openDetailsModal(id) {
    const p = storeData.products.find(x => x.id === id); if (!p) return;
    if (typeof saveRecentlyViewed === 'function') saveRecentlyViewed(p);

    const sz = extractSizes(p), imgs = getProductImages(p), revs = p.reviews || [];
    activeDetailsSize = sz.length ? sz[0] : '';
    const avgRev = revs.length ? (revs.reduce((s, r) => s + Number(r.stars), 0) / revs.length).toFixed(1) : '5.0';
    const autoAlt = esc(`${p.name || 'Product'}${p.category ? ' - ' + p.category : ''} - CHITRO MART BD`);
    const isSaved = wishlist.includes(p.id);

    let saveBadge = '';
    if (p.oldPrice && p.oldPrice > p.price) {
        const pct = Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
        saveBadge = `<span class="cm-save-badge">🔥 ${pct}% ছাড় (৳ ${formatPrice(p.oldPrice - p.price)} সাশ্রয়)</span>`;
    }

    const revHtml = revs.length ? `<div class="reviews-section">
        <div class="cm-rev-summary">
            <div class="cm-rev-score"><span class="cm-rev-num">${avgRev}</span><div><div style="color:#f59e0b;font-size:13px">★★★★★</div><small style="color:var(--muted);font-size:11px">মোট ${revs.length}টি যাচাইকৃত রিভিউ</small></div></div>
            <span class="cm-sc-pill"><i class="fa-solid fa-circle-check"></i> Verified Quality</span>
        </div>
        <div class="cm-rev-grid">${revs.map(r => `<div class="cm-rev-item">
            <div class="cm-rev-top">
                <div class="cm-rev-user"><div class="cm-rev-ava">${esc((r.name || 'C').charAt(0).toUpperCase())}</div><div><strong style="font-size:12px;color:var(--navy)">${esc(r.name)}</strong><span class="cm-rev-verified"><i class="fa-solid fa-check-double"></i> Verified Buyer</span></div></div>
                <span class="review-stars" style="font-size:12px">${'★'.repeat(Number(r.stars) || 5)}</span>
            </div>
            <p style="font-size:12px;color:#475569;line-height:1.5">${esc(r.text)}</p>
        </div>`).join('')}</div>
    </div>` : '';

    $('detailsModalBody').innerHTML = `<div class="details-layout">
        <div>
            <div class="details-img-box"><img id="detMainImg" src="${imgs[0] || ''}" alt="${autoAlt}" style="cursor:zoom-in" title="বড় করে দেখতে ক্লিক করুন" onclick="openImgZoom('${esc(imgs[0] || '')}','${esc(p.name)}')"></div>
            ${imgs.length > 1 ? `<div class="thumb-strip">${imgs.map((s, i) => `<img src="${s}" alt="${esc(p.name)} View ${i + 1}" class="thumb-item ${i === 0 ? 'active' : ''}" onclick="switchDetailImg(this)">`).join('')}</div>` : ''}
        </div>
        <div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px">
                <span class="details-cat-pill" style="margin-bottom:0">${esc(p.category)}</span>
                ${p.sku ? `<span class="details-cat-pill" style="margin-bottom:0;background:#e0f2fe;color:#0369a1">SKU: ${esc(p.sku)}</span>` : ''}
                <span class="details-cat-pill" style="margin-bottom:0;background:#f1f5f9;color:#475569">ID: ${esc(p.id)}</span>
                <button type="button" class="cm-share-pill-btn" onclick="openMasterSharePopup('${esc(p.id)}')"><i class="fa-solid fa-share-nodes"></i> Share</button>
            </div>
            <h3 class="details-title">${esc(p.name)}</h3>
            <div class="details-price-row"><span class="current-price">৳ ${formatPrice(p.price)}</span>${p.oldPrice ? `<span class="old-price">৳ ${formatPrice(p.oldPrice)}</span>` : ''}${saveBadge}</div>
            ${sz.length ? `<span class="size-picker-label">সাইজ পছন্দ করুন:</span><div class="size-pills" id="detSizePills">${sz.map((s, i) => `<button type="button" class="size-pill-btn ${i === 0 ? 'active' : ''}" onclick="selectDetailsSize('${esc(s)}',this)">${esc(s)}</button>`).join('')}</div>` : ''}
            <span class="size-picker-label">📋 বিবরণ ও সাইজ চার্ট:</span>
            <div class="spec-box">${formatDetailsHtml(p.spec || p.shortSpec)}</div>
            <div class="details-actions">
                <button class="btn-details" onclick="addToCart('${p.id}',activeDetailsSize)"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button>
                <button class="btn-order-now" onclick="openOrderModal('${p.id}',activeDetailsSize)"><i class="fa-solid fa-bolt"></i> Order Now</button>
                <button type="button" id="detModalWishBtn" class="cm-wish-modal-btn ${isSaved ? 'saved' : ''}" onclick="toggleModalWishBtn('${p.id}')"><i class="fa-${isSaved ? 'solid' : 'regular'} fa-heart"></i> ${isSaved ? 'Saved' : 'Wishlist'}</button>
            </div>
            <button type="button" class="cm-wa-order-btn" onclick="orderDirectWaFromDetails('${p.id}')"><i class="fa-brands fa-whatsapp" style="font-size:17px"></i> WhatsApp-এ সরাসরি অর্ডার করুন</button>
            <div class="cm-trust-strip"><span><i class="fa-solid fa-shield-halved" style="color:#0ea646"></i> ১০০% ক্যাশ অন ডেলিভারি</span><span>•</span><span><i class="fa-solid fa-truck-fast" style="color:#0ea646"></i> ২৪-৭২ ঘন্টায় ডেলিভারি</span><span>•</span><span><i class="fa-solid fa-rotate-left" style="color:#0ea646"></i> সহজ রিটার্ন</span></div>
        </div>
    </div>${revHtml}`;
    openModal('detailsModal');
}

function switchDetailImg(el) {
    const main = $('detMainImg');
    if (main) { main.src = el.src; main.setAttribute('onclick', `openImgZoom('${el.src}','Product')`); }
    document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
}
function selectDetailsSize(sz, btn) { activeDetailsSize = sz; document.querySelectorAll('#detSizePills .size-pill-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); }
function toggleModalWishBtn(pid) {
    toggleWishlist(pid);
    const btn = $('detModalWishBtn'); if (!btn) return;
    const saved = wishlist.includes(pid);
    btn.classList.toggle('saved', saved);
    btn.innerHTML = saved ? '<i class="fa-solid fa-heart"></i> Saved' : '<i class="fa-regular fa-heart"></i> Wishlist';
}
function orderDirectWaFromDetails(pid) {
    const p = storeData.products.find(x => x.id === pid); if (!p) return;
    const shareUrl = `${location.origin}${location.pathname}?product=${encodeURIComponent(p.id)}`;
    const msg = `আসসালামু আলাইকুম! আমি এই পণ্যটি অর্ডার করতে চাই:\n📦 পণ্য: ${p.name}\n🏷️ দাম: ৳ ${formatPrice(p.price)}${activeDetailsSize ? `\n📏 সাইজ: ${activeDetailsSize}` : ''}${p.sku ? `\n🔖 SKU: ${p.sku}` : ''}\n🔗 লিংক: ${shareUrl}`;
    window.open(`${getWaLink()}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}
function openImgZoom(src, altTxt) {
    const imgSrc = $('detMainImg')?.src || src; if (!imgSrc) return;
    const z = document.createElement('div');
    z.className = 'cm-zoom-backdrop';
    z.innerHTML = `<button type="button" class="cm-zoom-close" onclick="this.closest('.cm-zoom-backdrop').remove()">&times;</button><img src="${imgSrc}" alt="${esc(altTxt || 'Product')}">`;
    z.onclick = e => { if (e.target === z) z.remove(); };
    document.body.appendChild(z);
}

/* 7. Master Share Popup */
function openMasterSharePopup(pid) {
    const p = storeData.products.find(x => x.id === pid); if (!p) return;
    const shareUrl = `${location.origin}${location.pathname}?product=${encodeURIComponent(pid)}`;
    const shareText = `🔥 ${p.name} — মাত্র ৳ ${formatPrice(p.price)}!\nএখনই অর্ডার করুন:\n${shareUrl}`;
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(shareUrl).catch(() => {});
    showToast('🔗 প্রোডাক্ট লিংক কপি হয়েছে!');

    document.querySelectorAll('.cm-share-backdrop').forEach(e => e.remove());
    const bd = document.createElement('div');
    bd.className = 'cm-share-backdrop';
    bd.innerHTML = `<div class="cm-share-box">
        <div class="cm-share-head"><h4>🔗 প্রোডাক্ট শেয়ার করুন</h4><button type="button" class="close-btn" style="color:#64748b;font-size:24px" onclick="this.closest('.cm-share-backdrop').remove()">&times;</button></div>
        <p style="font-size:12.5px;color:#334155;margin-bottom:10px"><b>${esc(p.name)}</b> • <span style="color:var(--primary);font-weight:700">৳ ${formatPrice(p.price)}</span></p>
        <div class="cm-share-url-row"><input type="text" value="${esc(shareUrl)}" readonly onclick="this.select()"><button type="button" id="cmShareCopyBtn" style="border:none;background:#2563eb;color:#fff;padding:0 14px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer">Copy</button></div>
        <div class="cm-share-grid">
            <a class="cm-share-btn" style="background:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText)}"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
            <a class="cm-share-btn" style="background:#1877f2" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}"><i class="fa-brands fa-facebook"></i> Facebook</a>
            <a class="cm-share-btn" style="background:#0088cc" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(p.name)}"><i class="fa-brands fa-telegram"></i> Telegram</a>
            <button type="button" id="cmShareFullBtn" class="cm-share-btn" style="background:#0f172a"><i class="fa-solid fa-copy"></i> নাম+দামসহ কপি</button>
            <button type="button" id="cmShareOtherBtn" class="cm-share-btn" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);grid-column:1/-1"><i class="fa-solid fa-share-nodes"></i> আরও অ্যাপ / অন্যান্য মাধ্যমে শেয়ার</button>
        </div>
    </div>`;
    bd.onclick = e => { if (e.target === bd) bd.remove(); };
    bd.querySelector('#cmShareCopyBtn').onclick = function () {
        if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).catch(() => {});
        this.textContent = 'Copied ✓';
        setTimeout(() => { if (this.isConnected) this.textContent = 'Copy'; }, 1500);
        showToast('✅ লিংক কপি হয়েছে!');
    };
    bd.querySelector('#cmShareFullBtn').onclick = function () {
        if (navigator.clipboard) navigator.clipboard.writeText(shareText).catch(() => {});
        showToast('✅ নাম, দাম ও লিংক কপি হয়েছে!');
    };
    bd.querySelector('#cmShareOtherBtn').onclick = async function () {
        if (navigator.share) {
            try { await navigator.share({ title: p.name, text: `${p.name} — ৳ ${formatPrice(p.price)}`, url: shareUrl }); return; } catch (e) {}
        }
        if (navigator.clipboard) navigator.clipboard.writeText(shareText).catch(() => {});
        showToast('✅ বিবরণ ও লিংক কপি হয়েছে! যেকোনো অ্যাপে পেস্ট করুন');
    };
    document.body.appendChild(bd);
}

/* 8. Live Search Bar Auto-Suggestion */
function setupSearchAutoSuggest() {
    const inp = $('searchInput');
    if (!inp || inp.dataset.cmSugBound) return;
    inp.dataset.cmSugBound = '1';

    let dd = $('cmSearchSuggest');
    if (!dd) { dd = document.createElement('div'); dd.id = 'cmSearchSuggest'; dd.className = 'cm-search-suggest'; document.body.appendChild(dd); }

    const positionDropdown = () => {
        const r = inp.getBoundingClientRect();
        dd.style.left = Math.max(10, r.left - 10) + 'px';
        dd.style.top = (r.bottom + 8) + 'px';
        dd.style.width = Math.min(r.width + 50, window.innerWidth - 20) + 'px';
    };
    const renderSuggestions = () => {
        const q = inp.value.trim().toLowerCase();
        if (!q) { dd.style.display = 'none'; return; }
        const matches = (storeData.products || []).filter(p => `${p.name || ''} ${p.sku || ''} ${p.category || ''} ${p.shortSpec || ''}`.toLowerCase().includes(q)).slice(0, 6);
        positionDropdown();
        if (!matches.length) {
            dd.innerHTML = `<div style="padding:14px;text-align:center;font-size:12px;color:#64748b">😔 "${esc(inp.value.trim())}" নামে কোনো পণ্য পাওয়া যায়নি</div>`;
            dd.style.display = 'block'; return;
        }
        dd.innerHTML = `<div class="cm-sug-head"><span>🔍 প্রস্তাবিত পণ্য (${matches.length})</span><span>ক্লিক করে দেখুন</span></div>` +
            matches.map(p => `<div class="cm-sug-item" onclick="openDetailsModal('${p.id}');$('cmSearchSuggest').style.display='none'">
                <img src="${getProductImages(p)[0] || ''}" alt="${esc(p.name)}">
                <div style="flex:1;min-width:0"><div class="cm-sug-name">${esc(p.name)}</div><small style="color:#64748b;font-size:11px">${esc(p.category || 'General')}${p.sku ? ' • SKU: ' + esc(p.sku) : ''}</small></div>
                <b style="color:var(--primary);font-size:13px;flex-shrink:0">৳ ${formatPrice(p.price)}</b>
            </div>`).join('');
        dd.style.display = 'block';
    };
    inp.addEventListener('input', renderSuggestions);
    inp.addEventListener('focus', () => { if (inp.value.trim()) renderSuggestions(); });
    document.addEventListener('click', e => { if (e.target !== inp && !dd.contains(e.target)) dd.style.display = 'none'; });
    window.addEventListener('resize', () => { if (dd.style.display === 'block') positionDropdown(); });
}

/* 9. Info Modals, Newsletter & Product Deep Link */
function openInfoModal(t) {
    const s = getSettings(), wa = getWaLink(), d = {
        about: { title: 'About ' + s.brand, html: `<h4>আমাদের সম্পর্কে</h4><p>${esc(s.aboutText)}</p><br><a href="${wa}" target="_blank" class="help-wa-pill"><i class="fa-brands fa-whatsapp"></i> সাহায্যের জন্য যোগাযোগ করুন</a>` },
        shipping: { title: 'Shipping Info (64 Districts)', html: `<h4>সারাদেশের ৬৪ জেলায় হোম ডেলিভারি</h4><p>• ঢাকার ভেতরে (ঢাকা, গাজীপুর, নারায়ণগঞ্জ — ৩ জেলা): ২৪-৪৮ ঘণ্টা (৳${s.dhakaCharge})<br>• ঢাকার বাইরে (অন্যান্য ৬১ জেলা — মোট ৬৪ জেলা): ৪৮-৭২ ঘণ্টা (৳${s.outsideCharge})</p>` },
        return: { title: 'Return Policy', html: `<h4>সহজ রিটার্ন</h4><p>${esc(s.policyText)}</p><br><a href="${wa}" target="_blank" class="help-wa-pill"><i class="fa-brands fa-whatsapp"></i> WhatsApp-এ যোগাযোগ করুন</a>` },
        privacy: { title: 'Privacy Policy', html: `<h4>গোপনীয়তা নীতি</h4><p>আপনার নাম, মোবাইল নম্বর ও ডেলিভারি ঠিকানা শুধাত্র আপনার অর্ডার ডেলিভারি ও ট্র্যাকিংয়ের জন্য নিরাপদে সংরক্ষিত থাকে। আমরা কারো সাথে আপনার তথ্য শেয়ার করি না।</p>` },
        help: { title: 'Help & Support', html: `<h4>২৪/৭ কাস্টমার সাপোর্ট</h4><p>যেকোনো সাহায্যের জন্য নিচের বাটনে ক্লিক করে সরাসরি WhatsApp বা Website Live Chat-এ মেসেজ দিন:</p><br><a href="${wa}" target="_blank" class="help-wa-pill"><i class="fa-brands fa-whatsapp"></i> সাহায্যের জন্য যোগাযোগ করুন</a>` }
    }[t] || { title: 'Info', html: '' };
    $('infoModalTitle').textContent = d.title; $('infoModalBody').innerHTML = d.html; openModal('infoModal');
}
function subscribeNewsletter(e) { e.preventDefault(); $('newsEmail').value = ''; showToast('ধন্যবাদ!'); }

function checkProductDeepLink() {
    const pid = new URLSearchParams(location.search).get('product') || new URLSearchParams(location.search).get('p');
    if (!pid) return;
    let tries = 0;
    const timer = setInterval(() => {
        tries++;
        if ((storeData.products || []).some(p => p.id === pid)) { clearInterval(timer); openDetailsModal(pid); }
        else if (tries > 25) clearInterval(timer);
    }, 250);
}

/* 10. Clean Unified Bootloader */
window.addEventListener('DOMContentLoaded', () => {
    if (typeof populateDistSelect === 'function') {
        populateDistSelect('directDist');
        populateDistSelect('cartDist');
        populateDistSelect('addrDist');
    }

    if (window.__CM_STORE_RAW__) {
        storeData = normalizeStore(window.__CM_STORE_RAW__);
        window.__CM_STORE_RAW__ = null;
        hasCachedStore = true;
    } else {
        try {
            const localData = JSON.parse(localStorage.getItem('chitro_store_v8') || 'null');
            if (localData && typeof localData === 'object') { storeData = normalizeStore(localData); hasCachedStore = true; }
        } catch (e) {}
    }

    applySettings(false);
    renderAll();
    startSlider();
    startFlashTimer();
    setupSearchAutoSuggest();
    setTimeout(() => generateShortcutManifest(getSettings().brand, getSettings().themeColor), 80);
    setTimeout(trackVisitor, 1500);
    if (location.search.includes('getlogo=1')) setTimeout(downloadFaviconPng, 400);

    loadStoreFromCloud().then(() => {
        if (currentUser && typeof syncCurrentUserProfile === 'function') syncCurrentUserProfile();
        setTimeout(checkOfferPopup, 1200);
    });

    if (currentUser && typeof pullCloudCartWishlist === 'function') pullCloudCartWishlist();
    checkProductDeepLink();
});
