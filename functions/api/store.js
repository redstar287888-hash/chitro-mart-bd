const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";

export async function onRequestGet(context) {
  const { request } = context;
  const url = new URL(request.url);
  const isFast = url.searchParams.get("fast") === "1";

  // ক্যাশ কি তৈরি (Cloudflare Edge Cache)
  const cacheKey = new Request(url.origin + (isFast ? "/api/store-fast" : "/api/store-full"), request);
  const cache = caches.default;
  let response = await cache.match(cacheKey);

  if (!response) {
    try {
      const fbRes = await fetch(`${FB_URL}/store.json`, {
        headers: { "Accept": "application/json" }
      });
      if (!fbRes.ok) throw new Error("Firebase error");
      const fullData = await fbRes.json();

      let outputData = fullData;

      // ফাস্ট মোড: প্রথম ৪৮টি প্রোডাক্ট দেবে (সাইজ মাত্র ৪০ KB — ০.২ সেকেন্ডে যাবে!)
      if (isFast && fullData && Array.isArray(fullData.products)) {
        outputData = {
          updatedAt: fullData.updatedAt || Date.now(),
          settings: fullData.settings || {},
          slides: fullData.slides || [],
          categories: fullData.categories || [],
          coupons: fullData.coupons || [],
          products: fullData.products.slice(0, 48) // শুধু প্রথম ৪৮টি
        };
      }

      response = new Response(JSON.stringify(outputData), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          // ৫ মিনিট ক্লাউডফ্লেয়ার ঢাকার সার্ভারে ক্যাশ রাখবে, যাতে বারবার আমেরিকায় কল না যায়
          "Cache-Control": "public, max-age=60, s-maxage=300",
          "Access-Control-Allow-Origin": "*"
        }
      });

      context.waitUntil(cache.put(cacheKey, response.clone()));
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
  }

  return response;
}
