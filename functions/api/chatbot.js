const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (url.searchParams.get("debug") === "1") {
    if (env.DEBUG_KEY && url.searchParams.get("key") !== env.DEBUG_KEY) {
      return jsonResp({ ok: false, error: "Unauthorized" }, 401);
    }
    return runDiagnosticTest(env);
  }

  const ttsText = (url.searchParams.get("tts") || "").trim();
  if (!ttsText) {
    return jsonResp({ ok: true, msg: "Chitra AI Voice Endpoint Ready" }, 200);
  }

  return handleGirlVoiceTts(request, env, ttsText, context);
}

function getKeys(env) {
  const geminiKey =
    env.GEMINI_API_KEY ||
    env.GOOGLE_API_KEY ||
    env.GOOGLE_GEMINI_API_KEY ||
    env.GEMINI_KEY ||
    env.AI_API_KEY ||
    env.API_KEY ||
    "";
  const groqKey = env.GROQ_API_KEY || env.GROQ_KEY || "";
  const orKey = env.OPENROUTER_API_KEY || env.OPENROUTER_KEY || "";
  return {
    geminiKey: String(geminiKey).trim(),
    groqKey: String(groqKey).trim(),
    orKey: String(orKey).trim()
  };
}

async function safeReadJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function runDiagnosticTest(env) {
  const { geminiKey, groqKey, orKey } = getKeys(env);
  const report = {
    hasGeminiKey: !!geminiKey,
    hasGroqKey: !!groqKey,
    hasOpenRouterKey: !!orKey,
    textTest: null,
    ttsTest: null
  };

  if (geminiKey) {
    try {
      const r = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK" }] }] })
        }
      );
      const j = await safeReadJson(r);
      report.textTest = { status: r.status, ok: r.ok, error: j?.error?.message || null };
    } catch (e) {
      report.textTest = { ok: false, error: e.message };
    }

    try {
      const tr = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "আসসালামু আলাইকুম!" }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } } }
            }
          })
        }
      );
      const tj = await safeReadJson(tr);
      report.ttsTest = {
        status: tr.status,
        ok: tr.ok && !!tj?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data,
        error: tj?.error?.message || null
      };
    } catch (e) {
      report.ttsTest = { ok: false, error: e.message };
    }
  }

  return jsonResp(report, 200);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResp({ ok: false, error: "Invalid JSON" }, 400);
  }

  const query = String(body?.query || "").trim();
  const history = Array.isArray(body?.history) ? body.history : [];
  const candidates = Array.isArray(body?.candidates) ? body.candidates : [];
  const categories = Array.isArray(body?.categories) ? body.categories : [];
  const lastShown = Array.isArray(body?.lastShown) ? body.lastShown : [];
  const currentProduct =
    body?.currentProduct && typeof body.currentProduct === "object" ? body.currentProduct : null;
  const settings = body?.settings && typeof body.settings === "object" ? body.settings : {};

  const { geminiKey, groqKey, orKey } = getKeys(env);
  if (!geminiKey && !groqKey && !orKey) {
    return jsonResp({ ok: false, noKey: true }, 200);
  }
  if (!query) {
    return jsonResp({ ok: false, error: "Empty query" }, 400);
  }

  const systemPrompt = `You are Chitra (চিত্রা), the smart, female AI shopping assistant for "CHITRO MART BD".
Store Info:
- Delivery: Dhaka, Gazipur, Narayanganj ৳${settings.dhakaCharge || 70} (24-48h). Outside 64 districts ৳${settings.outsideCharge || 130} (48-72h).
- Payment: COD, bKash, Nagad.
- Available Categories: ${JSON.stringify(categories)}
${currentProduct ? `- Currently open popup on screen: ${currentProduct.name} (৳${currentProduct.price})` : ""}
${lastShown.length ? `- Currently shown on screen (#1..#8): ${lastShown.map((x) => `#${x.num} ${x.name}`).join(" | ")}` : ""}
- Top matching store products: ${JSON.stringify(candidates)}

RULES:
1. Reply in warm, short, natural spoken Bengali (1 crisp sentence max, NO *, #, emojis, or URLs).
2. Choose the exact "action":
   - "NONE": general chat, greeting, price/delivery Q&A when no UI action is needed.
   - "SHOW_PRODUCTS": customer asks to see/search products ("ঘড়ি দেখাও", "টি৮০০ আল্ট্রা", "১০০০ টাকার নিচে হুডি"). Also fill "search_keywords" (English/Bengali keywords) and "search_label".
   - "OPEN_DETAILS": customer asks for details of an item (set "ordinal" 1..8 if referencing #1..#8, e.g. "২ নম্বরটা", "প্রথমটা").
   - "OPEN_ORDER": customer wants to order/buy an item directly (set "ordinal" if referencing #1..#8).
   - "ADD_TO_CART": customer wants to add an item to cart ("কার্টে যোগ করো").
   - "FILTER_CATEGORY": customer asks for a specific category from Available Categories (set "category").
   - "RESET_STORE": customer asks to see all products or clear filter ("সব প্রোডাক্ট দেখাও", "ফিল্টার সরাও").
   - "CLOSE_MODAL": close/remove/hide popup ("ডিটেইলস বন্ধ করো", "সরাও", "ক্লোজ করো", "কেটে দাও").
   - "OPEN_HELP": Help Center / Customer Support.
   - "OPEN_ABOUT": About Us ("আমাদের সম্পর্কে বলো").
   - "OPEN_SHIPPING": Shipping Info ("ডেলিভারি পলিসি খোলো").
   - "OPEN_RETURN": Return/Refund Policy ("রিটার্ন পলিসি দেখাও").
   - "OPEN_CART": open shopping cart drawer ("কার্ট দেখাও").
   - "OPEN_WISHLIST": open wishlist drawer ("উইশলিস্ট দেখাও").
   - "TRACK_ORDER": track order status ("আমার অর্ডার কোথায়", set "order_id" if spoken).
   - "OPEN_WHATSAPP": WhatsApp ("হোয়াটসঅ্যাপ দাও", "সরাসরি কথা বলবো").
3. Set "max_price" (number, 0 if none), "sort" ("low" | "high" | "newest" | ""), "search_label" (short Bengali label), "size", "district", "thana" when mentioned.
Output ONLY valid JSON:
{"reply_bn":"","action":"NONE","search_keywords":[],"max_price":0,"sort":"","search_label":"","ordinal":0,"size":"","district":"","thana":"","category":"","order_id":""}`;

  const userMessage = `Customer said: "${query}"`;
  const errors = [];

  if (geminiKey) {
    const gModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-hydrogen"];
    const contents = history.slice(-4).map((h) => ({
      role: h?.role === "assistant" ? "model" : "user",
      parts: [{ text: String(h?.text || "") }]
    }));
    contents.push({ role: "user", parts: [{ text: userMessage }] });

    for (const mdl of gModels) {
      try {
        const generationConfig = {
          temperature: 0.15,
          responseMimeType: "application/json"
        };
        if (mdl !== "gemini-3.5-flash-lite") {
          generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
        }

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig
            })
          }
        );
        const j = await safeReadJson(res);
        const raw = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (res.ok && raw) {
          const parsed = safeJsonParse(raw);
          if (parsed) return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
        }
        errors.push(`${mdl}:${res.status}`);
      } catch (e) {
        errors.push(`${mdl}:${e.message}`);
      }
    }
  }

  if (groqKey) {
    try {
      const parsed = await callOpenAiCompat(
        "https://api.groq.com/openai/v1/chat/completions",
        groqKey,
        "openai/gpt-oss-20b",
        systemPrompt,
        history,
        userMessage,
        true
      );
      if (parsed) return jsonResp({ ok: true, result: parsed, provider: "groq" }, 200);
      errors.push("groq:invalid_response");
    } catch (e) {
      errors.push(`groq:${e.message}`);
    }
  }

  if (orKey) {
    try {
      const parsed = await callOpenAiCompat(
        "https://openrouter.ai/api/v1/chat/completions",
        orKey,
        "google/gemini-3.5-flash-lite",
        systemPrompt,
        history,
        userMessage,
        true
      );
      if (parsed) return jsonResp({ ok: true, result: parsed, provider: "openrouter" }, 200);
      errors.push("openrouter:invalid_response");
    } catch (e) {
      errors.push(`openrouter:${e.message}`);
    }
  }

  return jsonResp({ ok: false, noKey: false, error: "AI providers failed", details: errors }, 502);
}

async function handleGirlVoiceTts(request, env, rawText, context) {
  const cleanText = rawText
    .replace(/<[^>]*>/g, " ")
    .replace(/[*_#`~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  if (!cleanText) return new Response("Empty", { status: 400, headers: CORS_HEADERS });

  const url = new URL(request.url);
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}${url.pathname}?tts=${encodeURIComponent(cleanText)}`);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const { geminiKey } = getKeys(env);
  if (geminiKey) {
    for (const mdl of ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"]) {
      const ctrl = new AbortController();
      const tId = setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`,
          {
            method: "POST",
            signal: ctrl.signal,
            headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: cleanText,
                      speechMetadata: { style: "Warm, cheerful, natural Bangladeshi Bengali female tone" }
                    }
                  ]
                }
              ],
              generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } }
                }
              }
            })
          }
        );

        const j = await safeReadJson(res);
        const inline = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (res.ok && inline?.data) {
          const bytes = base64ToBytes(inline.data);
          const mime = String(inline.mimeType || "").toLowerCase();
          const isMp3 = mime.includes("mpeg") || mime.includes("mp3");
          const isWav = mime.includes("wav") || hasRiffHeader(bytes);
          const outBytes =
            isMp3 || isWav
              ? bytes
              : pcmToWav(bytes, Number((mime.match(/rate=(\d+)/) || [])[1]) || 24000);
          const outType = isMp3 ? "audio/mpeg" : "audio/wav";

          const resp = new Response(outBytes, {
            headers: {
              ...CORS_HEADERS,
              "Content-Type": outType,
              "Cache-Control": "public, max-age=86400",
              "X-Voice-Engine": mdl
            }
          });
          context.waitUntil(cache.put(cacheKey, resp.clone()));
          return resp;
        }
      } catch {
      } finally {
        clearTimeout(tId);
      }
    }
  }

  try {
    const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bn&q=${encodeURIComponent(
      cleanText.slice(0, 180)
    )}`;
    const gRes = await fetch(gUrl, {
      headers: { "User-Agent": "Mozilla/5.0", Referer: "https://translate.google.com/" }
    });
    if (gRes.ok) {
      const resp = new Response(await gRes.arrayBuffer(), {
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400",
          "X-Voice-Engine": "google-translate-fallback"
        }
      });
      context.waitUntil(cache.put(cacheKey, resp.clone()));
      return resp;
    }
  } catch {}

  return new Response("TTS unavailable", { status: 502, headers: CORS_HEADERS });
}

function hasRiffHeader(bytes) {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46
  );
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function pcmToWav(pcmBytes, sampleRate = 24000) {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const ws = (o, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i));
  };
  ws(0, "RIFF");
  view.setUint32(4, 36 + pcmBytes.length, true);
  ws(8, "WAVE");
  ws(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ws(36, "data");
  view.setUint32(40, pcmBytes.length, true);
  const wav = new Uint8Array(44 + pcmBytes.length);
  wav.set(new Uint8Array(header), 0);
  wav.set(pcmBytes, 44);
  return wav;
}

async function callOpenAiCompat(url, key, model, sysPrompt, history, userMsg, jsonMode = false) {
  const messages = [
    { role: "system", content: sysPrompt },
    ...history.slice(-4).map((h) => ({
      role: h?.role === "assistant" ? "assistant" : "user",
      content: String(h?.text || "")
    })),
    { role: "user", content: userMsg }
  ];
  const payload = { model, temperature: 0.15, messages };
  if (jsonMode) payload.response_format = { type: "json_object" };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(payload)
  });
  const j = await safeReadJson(res);
  const raw = j?.choices?.[0]?.message?.content;
  return res.ok && raw ? safeJsonParse(raw) : null;
}

function safeJsonParse(txt) {
  try {
    const s = String(txt || "")
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const m = s.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : s);
  } catch {
    return null;
  }
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
