const FB_URL = "https://chitro-mart-bd-default-rtdb.firebaseio.com";
const DEFAULT_PASS = "redstar(())";

export async function onRequestGet(context) {
  const { request, env } = context;

  // নিরাপত্তার জন্য অ্যাডমিন পাসওয়ার্ড যাচাই
  const sentPass = request.headers.get("x-admin-pass") || "";
  let validPass = env.SYNC_PASS || "";
  if (!validPass) {
    try {
      const pRes = await fetch(`${FB_URL}/store/settings/adminPass.json`);
      const pVal = await pRes.json();
      validPass = pVal || DEFAULT_PASS;
    } catch (e) {
      validPass = DEFAULT_PASS;
    }
  }
  if (!sentPass || sentPass !== validPass) {
    return jsonResp({ ok: false, error: "ভুল অ্যাডমিন পাসওয়ার্ড!" }, 401);
  }

  if (!env.MOHASAGOR_API_KEY || !env.MOHASAGOR_SECRET_KEY) {
    return jsonResp(
      { ok: false, error: "Cloudflare Settings-এ MOHASAGOR_API_KEY এবং MOHASAGOR_SECRET_KEY সেট করা হয়নি!" },
      500
    );
  }

  const url = new URL(request.url);
  const page = url.searchParams.get("page") || "1";
  const updatedSince = url.searchParams.get("updated_since") || "";

  const apiUrl = new URL("https://mohasagor.com/api/reseller/product");
  apiUrl.searchParams.set("page", page);
  if (updatedSince) {
    apiUrl.searchParams.set("updated_since", updatedSince);
  }

  try {
    const res = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: {
        "api-key": env.MOHASAGOR_API_KEY,
        "secret-key": env.MOHASAGOR_SECRET_KEY,
        "Accept": "application/json",
      },
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return jsonResp({ ok: false, error: "মহাসাগর থেকে সঠিক JSON আসেনি", raw: text.slice(0, 200) }, 502);
    }
    if (!res.ok) {
      return jsonResp({ ok: false, error: data.message || `Mohasagor HTTP ${res.status}`, data }, res.status);
    }
    return jsonResp({ ok: true, data }, 200);
  } catch (err) {
    return jsonResp({ ok: false, error: err.message || "Network Error" }, 500);
  }
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
