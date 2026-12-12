export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const ttsText = (url.searchParams.get("tts") || "").trim();

  if (!ttsText) {
    return jsonResp({ ok: true, msg: "Chitra AI Voice Endpoint Active" }, 200);
  }

  return handleGirlVoiceTts(request, env, ttsText, context);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return jsonResp({ ok: false, error: "Invalid JSON" }, 400);
  }

  const {
    query = "",
    history = [],
    candidates = [],
    categories = [],
    lastShown = [],
    currentProduct = null,
    settings = {}
  } = body;

  if (!String(query).trim()) {
    return jsonResp({ ok: false, error: "Empty query" }, 400);
  }

  const systemPrompt = `You are Chitra (চিত্রা), a sweet, cheerful, polite young Bangladeshi female AI voice shopping assistant for "CHITRO MART BD".
Store Info:
- Inside Dhaka (Dhaka, Gazipur, Narayanganj) delivery: ৳${settings.dhakaCharge || 70} (24-48h). Outside Dhaka (64 districts): ৳${settings.outsideCharge || 130} (48-72h).
- Payment: Cash on Delivery (COD), bKash, Nagad.
- Available Categories: ${JSON.stringify(categories)}
${currentProduct ? `- Customer is currently viewing Product Details: ${JSON.stringify(currentProduct)}` : ""}
${lastShown.length ? `- Products shown in previous chat turn (in order #1, #2...): ${JSON.stringify(lastShown)}` : ""}
- Top matching real products from store database: ${JSON.stringify(candidates)}

STRICT RULES:
1. Reply in warm, friendly, sweet spoken Bengali (1 to 2 short sentences max, since it is spoken aloud!). Never use markdown *, #, emojis, or raw URLs in reply_bn.
2. If the customer greets you or says salam (সালাম / হ্যালো / কেমন আছো), reply warmly starting with "ওয়ালাইকুমুস সালাম!" or "আসসালামু আলাইকুম!".
3. Pick the exact right "action":
   - "SHOW_PRODUCTS": User wants to see/search products. Put 1 to 4 exact IDs from candidates ONLY in "product_ids".
   - "OPEN_DETAILS": User wants details/specs/photos of a specific product. Put exact ID in "target_product_id".
   - "OPEN_ORDER": User wants to order/buy a specific product now. Put exact ID in "target_product_id" (and optional "size").
   - "ADD_TO_CART": User wants to add a product to cart. Put exact ID in "target_product_id" (and optional "size").
   - "FILTER_CATEGORY": User wants to browse a full category. Put exact name from Available Categories in "category".
   - "TRACK_ORDER": User asks to track an order ("order_id" like "CM-123456" if mentioned, else "").
   - "OPEN_CART": Open cart drawer.
   - "OPEN_WISHLIST": Open wishlist drawer.
   - "OPEN_WHATSAPP": Connect to WhatsApp support.
   - "NONE": Normal spoken reply (delivery, payment, greetings, or politely saying no product matched).
4. NEVER invent any product_id! Only use exact "id" values from candidates, lastShown, or currentProduct.
5. Return ONLY valid raw JSON:
{"reply_bn":"...","action":"...","product_ids":[],"target_product_id":"","size":"","category":"","order_id":""}`;

  const userMessage = `Customer said: "${query}"`;

  const geminiKey = env.GEMINI_API_KEY || env.GOOGLE_API_KEY || env.AI_API_KEY || "";
  if (geminiKey) {
    const gModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash-lite"];
    const contents = [
      ...history.slice(-6).map(h => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: String(h.text || "") }]
      })),
      { role: "user", parts: [{ text: userMessage }] }
    ];
    for (const mdl of gModels) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.25, responseMimeType: "application/json" }
          })
        });
        const j = await res.json();
        const raw = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (res.ok && raw) {
          const parsed = safeJsonParse(raw);
          if (parsed) return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
        }
      } catch (e) {}
    }
  }

  const groqKey = env.GROQ_API_KEY || "";
  if (groqKey) {
    const grModels = ["openai/gpt-oss-20b", "meta-llama/llama-4-scout-17b-16e-instruct"];
    for (const mdl of grModels) {
      try {
        const parsed = await callOpenAiCompat("https://api.groq.com/openai/v1/chat/completions", groqKey, mdl, systemPrompt, history, userMessage);
        if (parsed) return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
      } catch (e) {}
    }
  }

  const orKey = env.OPENROUTER_API_KEY || "";
  if (orKey) {
    try {
      const parsed = await callOpenAiCompat("https://openrouter.ai/api/v1/chat/completions", orKey, "openrouter/free", systemPrompt, history, userMessage);
      if (parsed) return jsonResp({ ok: true, result: parsed, provider: "openrouter/free" }, 200);
    } catch (e) {}
  }

  return jsonResp({ ok: false, noKey: true }, 200);
}

/* ==================== CUTE GIRL VOICE TTS ENGINE ==================== */
async function handleGirlVoiceTts(request, env, rawText, context) {
  const cleanText = rawText.replace(/<[^>]*>/g, " ").replace(/[*_#`~]/g, "").replace(/\s+/g, " ").trim().slice(0, 260);
  if (!cleanText) return new Response("Empty", { status: 400 });

  const cache = caches.default;
  const cacheKey = new Request(request.url);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // ১. প্রাইমারি: Gemini Cute Female Voice (Leda) — ফ্রি টিয়ার সাপোর্টেড
  const geminiKey = env.GEMINI_API_KEY || env.GOOGLE_API_KEY || env.AI_API_KEY || "";
  if (geminiKey) {
    const ttsModels = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"];
    for (const mdl of ttsModels) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: cleanText }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Leda" }
                }
              }
            }
          })
        });
        const j = await res.json();
        const inline = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (res.ok && inline && inline.data) {
          const bytes = base64ToBytes(inline.data);
          const mime = String(inline.mimeType || "").toLowerCase();
          let outBytes = bytes;
          let outType = "audio/wav";

          if (mime.includes("mpeg") || mime.includes("mp3")) {
            outType = "audio/mpeg";
          } else if (mime.includes("wav")) {
            outType = "audio/wav";
          } else {
            // Raw PCM 24kHz -> Playable WAV হেডার যুক্ত করা
            const rateMatch = mime.match(/rate=(\d+)/);
            const rate = rateMatch ? Number(rateMatch[1]) : 24000;
            outBytes = pcmToWav(bytes, rate);
          }

          const resp = new Response(outBytes, {
            headers: {
              "Content-Type": outType,
              "Cache-Control": "public, max-age=86400",
              "X-Voice-Engine": mdl
            }
          });
          context.waitUntil(cache.put(cacheKey, resp.clone()));
          return resp;
        }
      } catch (e) {}
    }
  }

  // ২. ফ্রি ব্যাকআপ (API Key ছাড়াই কাজ করবে): বাংলা মেয়েদের ন্যাচারাল MP3 ভয়েস
  try {
    const chunk = cleanText.slice(0, 190);
    const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bn&q=${encodeURIComponent(chunk)}`;
    const gRes = await fetch(gUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36",
        "Referer": "https://translate.google.com/"
      }
    });
    if (gRes.ok) {
      const mp3Buf = await gRes.arrayBuffer();
      const resp = new Response(mp3Buf, {
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400",
          "X-Voice-Engine": "bn-female-mp3"
        }
      });
      context.waitUntil(cache.put(cacheKey, resp.clone()));
      return resp;
    }
  } catch (e) {}

  return new Response("TTS unavailable", { status: 502 });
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
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, pcmBytes.length, true);
  const wav = new Uint8Array(44 + pcmBytes.length);
  wav.set(new Uint8Array(header), 0);
  wav.set(pcmBytes, 44);
  return wav;
}

async function callOpenAiCompat(url, key, model, sysPrompt, history, userMsg) {
  const messages = [
    { role: "system", content: sysPrompt },
    ...history.slice(-6).map(h => ({ role: h.role === "assistant" ? "assistant" : "user", content: String(h.text || "") })),
    { role: "user", content: userMsg }
  ];
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
    body: JSON.stringify({ model, temperature: 0.25, messages })
  });
  const j = await res.json();
  const raw = j?.choices?.[0]?.message?.content;
  return (res.ok && raw) ? safeJsonParse(raw) : null;
}

function safeJsonParse(txt) {
  try {
    let s = String(txt || "").trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const m = s.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : s);
  } catch (e) {
    return null;
  }
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
