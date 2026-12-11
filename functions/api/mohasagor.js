const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";
const DEFAULT_PASS = "redstar(())";
const RESELLER_ID = 47717;

export async function onRequestGet(context) {
  return handleGet(context);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // যদি পোস্ট রিকোয়েস্টটি মহাসাগরে অর্ডার পাঠানোর জন্য হয়
  if (url.pathname.endsWith("/order/push") || url.searchParams.get("action") === "push_order") {
    return handlePushOrder(request, env);
  }

  return new Response(JSON.stringify({ ok: false, error: "Invalid endpoint" }), {
    status: 400,
    headers: { "Content-Type": "application/json" }
  });
}

async function handleGet(context) {
  const { request, env } = context;
  const sentPass = request.headers.get("x-admin-pass") || "";
  let validPass = env.SYNC_PASS || "";
  if (!validPass) {
    try {
      const pRes = await fetch(`${FB_URL}/store/settings/adminPass.json`);
      const pVal = await pRes.json();
      validPass = pVal || DEFAULT_PASS;
    } catch (e) { validPass = DEFAULT_PASS; }
  }
  if (!sentPass || sentPass !== validPass) {
    return jsonResp({ ok: false, error: "ভুল অ্যাডমিন পাসওয়ার্ড!" }, 401);
  }

  if (!env.MOHASAGOR_API_KEY || !env.MOHASAGOR_SECRET_KEY) {
    return jsonResp({ ok: false, error: "Cloudflare-এ API Key সেট করা হয়নি!" }, 500);
  }

  const url = new URL(request.url);
  const page = url.searchParams.get("page") || "1";
  const updatedSince = url.searchParams.get("updated_since") || "";

  const apiUrl = new URL("https://mohasagor.com/api/reseller/product");
  apiUrl.searchParams.set("page", page);
  if (updatedSince) apiUrl.searchParams.set("updated_since", updatedSince);

  try {
    const res = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: { "api-key": env.MOHASAGOR_API_KEY, "secret-key": env.MOHASAGOR_SECRET_KEY, "Accept": "application/json" }
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) {
      return jsonResp({ ok: false, error: "মহাসাগর থেকে সঠিক JSON আসেনি", raw: text.slice(0, 200) }, 502);
    }
    if (!res.ok) return jsonResp({ ok: false, error: data.message || `Mohasagor HTTP ${res.status}`, data }, res.status);
    return jsonResp({ ok: true, data }, 200);
  } catch (err) {
    return jsonResp({ ok: false, error: err.message || "Network Error" }, 500);
  }
}

async function handlePushOrder(request, env) {
  try {
    const body = await request.json();
    const { adminPass, order } = body;

    let validPass = env.SYNC_PASS || DEFAULT_PASS;
    try {
      const pRes = await fetch(`${FB_URL}/store/settings/adminPass.json`);
      const pVal = await pRes.json();
      if (pVal) validPass = pVal;
    } catch (e) {}

    if (!adminPass || adminPass !== validPass) {
      return jsonResp({ ok: false, error: "ভুল অ্যাডমিন পাসওয়ার্ড!" }, 401);
    }
    if (!env.MOHASAGOR_API_KEY) {
      return jsonResp({ ok: false, error: "API Key নেই!" }, 500);
    }

    // মহাসাগরের রিকোয়ারমেন্ট অনুযায়ী বডি তৈরি
    const mohasagorBody = {
      orders: [
        {
          reseller_id: RESELLER_ID,
          invoice_no: String(order.orderId),
          customer_phone: String(order.customerPhone),
          customer_name: String(order.customerName),
          customer_address: String(order.address || order.district || "Bangladesh"),
          // যদি আপনার অর্ডারে city_id বা area থাকে, সেগুলোর ডিফল্ট মান এখানে দিতে পারেন
          city_id: 1, 
          area_id: 1,
          items: [
            {
              product_code: String(order.sku || order.productCode || "3002"),
              quantity: Number(order.qty || 1),
              sale_price: Number(order.total || 0)
            }
          ]
        }
      ]
    };

    const mRes = await fetch("https://mohasagor.com/api/reseller/order/store", {
      method: "POST",
      headers: {
        "api-key": env.MOHASAGOR_API_KEY,
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(mohasagorBody)
    });

    const mText = await mRes.text();
    let mJson;
    try { mJson = JSON.parse(mText); } catch (e) { mJson = { raw: mText }; }

    if (!mRes.ok) {
      return jsonResp({ ok: false, error: mJson.message || `Mohasagor API Error ${mRes.status}`, details: mJson }, mRes.status);
    }

    // মহাসাগরে সফলভাবে অর্ডার গেলে Firebase-এ অর্ডারের স্ট্যাটাস Confirmed ও কুরিয়ার আপডেট করে দেওয়া
    await fetch(`${FB_URL}/orders/${encodeURIComponent(order.orderId)}.json`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Confirmed",
        courier: "Mohasagor Dropshipping",
        currentLocation: "মহাসাগর ড্রপশিপিং প্যানেলে সফলভাবে পাঠানো হয়েছে",
        mohasagorSynced: true
      })
    });

    return jsonResp({ ok: true, data: mJson }, 200);
  } catch (err) {
    return jsonResp({ ok: false, error: err.message }, 500);
  }
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
