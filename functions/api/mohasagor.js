const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";
const NEW_PASS = "chitro@2026"; // আপনার নতুন পাসওয়ার্ড (চাইলে পরিবর্তন করতে পারেন)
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

  return jsonResp({ ok: false, error: "Invalid endpoint" }, 400);
}

// ফিক্সড নিরাপদ পাসওয়ার্ড যাচাই ফাংশন (String ও Number দুটোই হ্যান্ডেল করে)
async function isValidAdminPass(sentPass, env) {
  const cleanSent = String(sentPass || "").trim();
  if (!cleanSent) return false;

  // ১. নতুন সেট করা পাসওয়ার্ড মিললে সরাসরি ঢুকতে দেবে
  if (cleanSent === NEW_PASS) return true;

  // ২. Cloudflare-এ SYNC_PASS সেট করা থাকলে সেটি দিয়েও মিলিয়ে নেবে
  if (env.SYNC_PASS && cleanSent === String(env.SYNC_PASS).trim()) {
    return true;
  }

  // ৩. Firebase থেকে adminPass নিরাপদভাবে যাচাই (এরর অবজেক্ট ইগনোর করবে)
  try {
    const pRes = await fetch(`${FB_URL}/store/settings/adminPass.json`);
    if (pRes.ok) {
      const pVal = await pRes.json();
      if (pVal !== null && (typeof pVal === "string" || typeof pVal === "number")) {
        if (cleanSent === String(pVal).trim()) return true;
      }
    }
  } catch (e) {
    // Firebase এরর হলে ইগনোর করবে
  }

  return false;
}

async function handleGet(context) {
  const { request, env } = context;
  const sentPass = request.headers.get("x-admin-pass") || "";

  const authorized = await isValidAdminPass(sentPass, env);
  if (!authorized) {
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
      headers: {
        "api-key": env.MOHASAGOR_API_KEY,
        "secret-key": env.MOHASAGOR_SECRET_KEY,
        "Accept": "application/json"
      }
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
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

    const authorized = await isValidAdminPass(adminPass, env);
    if (!authorized) {
      return jsonResp({ ok: false, error: "ভুল অ্যাডমিন পাসওয়ার্ড!" }, 401);
    }

    if (!env.MOHASAGOR_API_KEY) {
      return jsonResp({ ok: false, error: "API Key নেই!" }, 500);
    }

    const mohasagorBody = {
      orders: [
        {
          reseller_id: RESELLER_ID,
          invoice_no: String(order.orderId),
          customer_phone: String(order.customerPhone),
          customer_name: String(order.customerName),
          customer_address: String(order.address || order.district || "Bangladesh"),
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
    try {
      mJson = JSON.parse(mText);
    } catch (e) {
      mJson = { raw: mText };
    }

    if (!mRes.ok) {
      return jsonResp({ ok: false, error: mJson.message || `Mohasagor API Error ${mRes.status}`, details: mJson }, mRes.status);
    }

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
