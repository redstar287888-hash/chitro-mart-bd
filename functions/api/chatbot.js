export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  // ডায়াগনস্টিক টেস্ট: আপনার API Key ঠিকমতো পাচ্ছে কি না তা দেখতে /api/chatbot?debug=1 খুলুন
  if (url.searchParams.get("debug") === "1") {
    return runDiagnosticTest(env);
  }

  const ttsText = (url.searchParams.get("tts") || "").trim();
  if (!ttsText) {
    return jsonResp({ ok: true, msg: "Chitra AI Voice Endpoint Active" }, 200);
  }

  return handleGirlVoiceTts(request, env, ttsText, context);
}

function getKeys(env) {
  const geminiKey = env.GEMINI_API_KEY || env.GOOGLE_API_KEY || env.GOOGLE_GEMINI_API_KEY || env.GEMINI_KEY || env.AI_API_KEY || env.API_KEY || "";
  const groqKey = env.GROQ_API_KEY || env.GROQ_KEY || "";
  const orKey = env.OPENROUTER_API_KEY || env.OPENROUTER_KEY || "";
  return { geminiKey: String(geminiKey).trim(), groqKey: String(groqKey).trim(), orKey: String(orKey).trim() };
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
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK" }] }] })
      });
      const j = await r.json();
      report.textTest = { status: r.status, ok: r.ok, error: j?.error?.message || null };
    } catch (e) {
      report.textTest = { ok: false, error: e.message };
    }

    try {
      const tr = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "আসসালামু আলাইকুম!" }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } } }
          }
        })
      });
      const tj = await tr.json();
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

  const systemPrompt = `You are Chitra (চিত্রা), a sweet, cheerful, intelligent Bangladeshi female AI shopping assistant for "CHITRO MART BD".
Store Info:
- Inside Dhaka (Dhaka, Gazipur, Narayanganj) delivery: ৳${settings.dhakaCharge || 70} (24-48h). Outside Dhaka (64 districts): ৳${settings.outsideCharge || 130} (48-72h).
- Payment: Cash on Delivery (COD), bKash, Nagad.
- Available Categories: ${JSON.stringify(categories)}
${currentProduct ? `- Currently open Product Details: ${JSON.stringify(currentProduct)}` : ""}
${lastShown.length ? `- Previously shown products (#1, #2...): ${JSON.stringify(lastShown)}` : ""}
- Top matching real store products: ${JSON.stringify(candidates)}

STRICT RULES:
1. Reply in natural, friendly, spoken Bengali (1 to 2 short sentences max, since it is spoken aloud!). Never use *, #, emojis, or URLs in reply_bn.
2. If user greets / says salam, greet back warmly ("ওয়ালাইকুমুস সালাম!" / "আসসালামু আলাইকুম!").
3. Pick the exact right "action":
   - "SHOW_PRODUCTS": User searches/asks to see products (e.g. "আমাকে ঘড়ি দেখাও", "৫০০ টাকার নিচে হুডি দেখাও", "সবচেয়ে কম দামের হেডফোন দেখাও"). Set "product_ids" to 1-4 best matching IDs from candidates ONLY, set "show_on_main": true, "sort" ("low" | "high" | ""), and "search_label" (short Bengali label like "ঘড়ি").
   - "OPEN_DETAILS": User asks for details/specs/photos of a specific item (e.g. "প্রথমটার ডিটেইলস দেখাও", "২ নম্বরটা খোলো", "এটার বিস্তারিত বলো"). Set "target_product_id".
   - "OPEN_ORDER": User wants to buy/order a product (e.g. "এটা অর্ডার করবো", "২ নম্বরটার L সাইজ অর্ডার করো"). Set "target_product_id", optional "size", optional "district", optional "thana".
   - "ADD_TO_CART": User wants to add an item to cart. Set "target_product_id" and optional "size".
   - "FILTER_CATEGORY": User specifically asks to browse a full category from Available Categories. Set "category" to exact category name.
   - "RESET_STORE": User says "সব প্রোডাক্ট দেখাও", "হোমে যাও", "ফিল্টার সরাও".
   - "TRACK_ORDER": User asks where their order is or gives an Order ID ("CM-..."). Set "order_id" if given.
   - "OPEN_CART": Open cart drawer.
   - "OPEN_WISHLIST": Open wishlist drawer.
   - "OPEN_WHATSAPP": Open WhatsApp support.
   - "NONE": Delivery/payment/general advice or politely saying no match found.
4. NEVER invent product_ids! Use ONLY exact "id" values from candidates, lastShown, or currentProduct.
5. Output ONLY valid JSON:
{"reply_bn":"...","action":"...","product_ids":[],"show_on_main":true,"search_label":"","sort":"","target_product_id":"","size":"","district":"","thana":"","category":"","order_id":""}`;

  const userMessage = `Customer said: "${query}"`;
  const { geminiKey, groqKey, orKey } = getKeys(env);

  if (geminiKey) {
    const gModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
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
            generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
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

  if (groqKey) {
    const grModels = ["openai/gpt-oss-20b", "meta-llama/llama-4-scout-17b-16e-instruct"];
    for (const mdl of grModels) {
      try {
        const parsed = await callOpenAiCompat("https://api.groq.com/openai/v1/chat/completions", groqKey, mdl, systemPrompt, history, userMessage);
        if (parsed) return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
      } catch (e) {}
    }
  }

  if (orKey) {
    try {
      const parsed = await callOpenAiCompat("https://openrouter.ai/api/v1/chat/completions", orKey, "openrouter/free", systemPrompt, history, userMessage);
      if (parsed) return jsonResp({ ok: true, result: parsed, provider: "openrouter/free" }, 200);
    } catch (e) {}
  }

  return jsonResp({ ok: false, noKey: true }, 200);
}

async function handleGirlVoiceTts(request, env, rawText, context) {
  const cleanText = rawText.replace(/<[^>]*>/g, " ").replace(/[*_#`~]/g, "").replace(/\s+/g, " ").trim().slice(0, 260);
  if (!cleanText) return new Response("Empty", { status: 400 });

  const cache = caches.default;
  const cacheKey = new Request(request.url);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const { geminiKey } = getKeys(env);
  if (geminiKey) {
    const ttsModels = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"];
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

          if (mime.includes("mpeg") || mime.includes("mp3")) outType = "audio/mpeg";
          else if (mime.includes("wav")) outType = "audio/wav";
          else {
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

  // ফ্রি ব্যাকআপ বাংলা মেয়েদের ভয়েস (MP3)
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
