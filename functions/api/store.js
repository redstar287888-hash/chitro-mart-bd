const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";

export async function onRequestGet(context) {
  const { request } = context;
  const cache = caches.default;
  let response = await cache.match(request);

  if (!response) {
    try {
      const fbRes = await fetch(`${FB_URL}/store.json`, {
        headers: { "Accept": "application/json" }
      });
      if (!fbRes.ok) {
        return new Response(JSON.stringify({ error: "Failed to load store" }), { status: 502 });
      }
      const data = await fbRes.json();
      response = new Response(JSON.stringify(data), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          // Cloudflare ৩ মিনিট তার মেমোরিতে জমা রাখবে, ফলে সার্ভারে কোনো চাপ পড়বে না
          "Cache-Control": "public, max-age=60, s-maxage=180, stale-while-revalidate=300",
          "Access-Control-Allow-Origin": "*"
        }
      });
      context.waitUntil(cache.put(request, response.clone()));
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
  }
  return response;
}
