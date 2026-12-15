const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";

function toArr(v) {
  if (Array.isArray(v)) return v;
  if (v && typeof v === "object") return Object.values(v);
  return [];
}

function toLiteProduct(p) {
  if (!p || typeof p !== "object") return null;
  const imgs = Array.isArray(p.images) && p.images.length ? p.images : (p.image ? [p.image] : []);
  const revs = Array.isArray(p.reviews) ? p.reviews : [];
  const avgRev = revs.length
    ? (revs.reduce((s, r) => s + Number(r.stars || 5), 0) / revs.length).toFixed(1)
    : null;

  return {
    id: p.id || "",
    name: p.name || "",
    sku: p.sku || "",
    shortSpec: p.shortSpec || "",
    sizes: p.sizes || "",
    price: p.price || 0,
    oldPrice: p.oldPrice || null,
    category: p.category || "General",
    isHot: !!p.isHot,
    image: imgs[0] || "",
    imgCount: imgs.length,
    revCount: revs.length,
    avgRev
  };
}

function findProductByCode(products, rawCode) {
  const code = String(rawCode || "").trim().toLowerCase();
  if (!code) return null;
  return (
    products.find(p => p && String(p.sku || "").trim().toLowerCase() === code) ||
    products.find(p => p && String(p.id || "").trim().toLowerCase() === code) ||
    null
  );
}

function getRelatedProducts(products, target, limit = 8) {
  if (!target) return [];
  const tId = String(target.id || "");
  const tCat = String(target.category || "").trim().toLowerCase();
  const tWords = String(target.name || "")
    .toLowerCase()
    .split(/\s+/)
    .filter(w => w.length > 2);

  const others = products.filter(p => p && String(p.id || "") !== tId);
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
  return scored.slice(0, limit).map(x => toLiteProduct(x.p)).filter(Boolean);
}

export async function onRequestGet(context) {
  const { request } = context;
  const url = new URL(request.url);
  const isFast = url.searchParams.get("fast") === "1";
  const isFresh = url.searchParams.get("fresh") === "1";
  const skuParam = (url.searchParams.get("sku") || url.searchParams.get("id") || "").trim();
  const offsetParam = url.searchParams.get("offset");
  const limitParam = url.searchParams.get("limit");

  let cachePath = "/api/store-full-v2";
  if (skuParam) {
    cachePath = `/api/store-item-v2?code=${encodeURIComponent(skuParam.toLowerCase())}`;
  } else if (offsetParam !== null) {
    const off = Math.max(0, Number(offsetParam) || 0);
    const lim = Math.min(60, Math.max(1, Number(limitParam) || 30));
    cachePath = `/api/store-page-v2?o=${off}&l=${lim}`;
  } else if (isFast) {
    cachePath = "/api/store-fast-v2";
  }

  const cacheKey = new Request(url.origin + cachePath);
  const cache = caches.default;

  if (!isFresh) {
    const cached = await cache.match(cacheKey);
    if (cached) return cached;
  }

  try {
    const fbRes = await fetch(`${FB_URL}/store.json`, {
      headers: { "Accept": "application/json" }
    });
    if (!fbRes.ok) throw new Error("Firebase error");
    const fullData = await fbRes.json();
    const allProducts = toArr(fullData?.products);

    let outputData = fullData;

    if (skuParam) {
      const target = findProductByCode(allProducts, skuParam);
      outputData = {
        updatedAt: fullData?.updatedAt || Date.now(),
        settings: fullData?.settings || {},
        categories: toArr(fullData?.categories),
        coupons: toArr(fullData?.coupons),
        product: target,
        related: getRelatedProducts(allProducts, target, 8),
        totalProducts: allProducts.length
      };
    } else if (offsetParam !== null) {
      const off = Math.max(0, Number(offsetParam) || 0);
      const lim = Math.min(60, Math.max(1, Number(limitParam) || 30));
      outputData = {
        updatedAt: fullData?.updatedAt || Date.now(),
        totalProducts: allProducts.length,
        offset: off,
        products: allProducts.slice(off, off + lim).map(toLiteProduct).filter(Boolean)
      };
    } else if (isFast) {
      outputData = {
        updatedAt: fullData?.updatedAt || Date.now(),
        settings: fullData?.settings || {},
        slides: toArr(fullData?.slides),
        categories: toArr(fullData?.categories),
        coupons: toArr(fullData?.coupons),
        totalProducts: allProducts.length,
        isLite: true,
        products: allProducts.slice(0, 24).map(toLiteProduct).filter(Boolean)
      };
    }

    const response = new Response(JSON.stringify(outputData), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=30, s-maxage=120",
        "Access-Control-Allow-Origin": "*"
      }
    });

    context.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
