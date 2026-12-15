const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";
const FALLBACK_OG_IMG = "https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?auto=format&fit=crop&w=1200&q=80";

function escAttr(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function toArr(v) {
  if (Array.isArray(v)) return v;
  if (v && typeof v === "object") return Object.values(v);
  return [];
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const url = new URL(request.url);
  const rawCode = decodeURIComponent(String(params.code || "")).replace(/\/+$/, "").trim();

  // product.html স্ট্যাটিক ফাইলটি লোড করা
  const assetRes = await env.ASSETS.fetch(new URL("/product.html", url.origin));
  if (!assetRes.ok) {
    return new Response("Product page template not found", { status: 404 });
  }

  let html = await assetRes.text();
  const safeRouteScript = `<script>window.__CM_ROUTE_CODE__=${JSON.stringify(rawCode).replace(/</g, "\\u003c")};</script>`;

  try {
    // একই ডোমেইনের ক্যাশ করা API বা Firebase থেকে প্রোডাক্টের মেটা তথ্য আনা
    let product = null;
    let brand = "Chitro Mart bd";

    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 1200);
    const apiRes = await fetch(`${url.origin}/api/store?sku=${encodeURIComponent(rawCode)}`, {
      cf: { cacheTtl: 120 },
      signal: ac.signal
    }).catch(() => null).finally(() => clearTimeout(timer));

    if (apiRes && apiRes.ok) {
      const apiData = await apiRes.json();
      product = apiData?.product || null;
      if (apiData?.settings?.brand) brand = apiData.settings.brand;
    } else {
      const fbRes = await fetch(`${FB_URL}/store.json`, { cf: { cacheTtl: 120 } }).catch(() => null);
      if (fbRes && fbRes.ok) {
        const fbData = await fbRes.json();
        if (fbData?.settings?.brand) brand = fbData.settings.brand;
        const prods = toArr(fbData?.products);
        const low = rawCode.toLowerCase();
        product =
          prods.find(p => p && String(p.sku || "").trim().toLowerCase() === low) ||
          prods.find(p => p && String(p.id || "").trim().toLowerCase() === low) ||
          null;
      }
    }

    if (product) {
      const title = `${product.name} — ৳${Number(product.price || 0).toLocaleString("en-IN")} | ${brand}`;
      const desc = (product.shortSpec || product.spec || `${product.name} — অর্ডার করুন ${brand} থেকে।`).replace(/\s+/g, " ").slice(0, 155);
      const imgs = Array.isArray(product.images) && product.images.length ? product.images : (product.image ? [product.image] : []);
      const firstHttpImg = imgs.find(u => typeof u === "string" && /^https?:\/\//i.test(u));
      const ogImg = firstHttpImg || FALLBACK_OG_IMG;
      const pageUrl = `${url.origin}/p/${encodeURIComponent(product.sku || product.id || rawCode)}`;

      html = html
        .replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title id="metaTitle">${escAttr(title)}</title>`)
        .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escAttr(desc)}">`)
        .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${escAttr(title)}">`)
        .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${escAttr(desc)}">`)
        .replace(/<meta\s+property="og:image"[^>]*>/i, `<meta property="og:image" content="${escAttr(ogImg)}">`)
        .replace(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${escAttr(pageUrl)}">`)
        .replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escAttr(pageUrl)}">`);
    }
  } catch (e) {}

  html = html.replace("</head>", `${safeRouteScript}\n</head>`);

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=30, s-maxage=120"
    }
  });
}
