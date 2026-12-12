export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);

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
  const report = { hasGeminiKey: !!geminiKey, hasGroqKey: !!groqKey, hasOpenRouterKey: !!orKey, textTest: null, ttsTest: null };
  if (geminiKey) {
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK" }] }] })
      });
      const j = await r.json();
      report.textTest = { status: r.status, ok: r.ok, error: j?.error?.message || null };
    } catch (e) { report.textTest = { ok: false, error: e.message }; }
    try {
      const tr = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-lite-tts:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "আসসালামু আলাইকুম!" }] }],
          generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } } } }
        })
      });
      const tj = await tr.json();
      report.ttsTest = { status: tr.status, ok: tr.ok && !!tj?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data, error: tj?.error?.message || null };
    } catch (e) { report.ttsTest = { ok: false, error: e.message }; }
  }
  return jsonResp(report, 200);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try { body = await request.json(); } catch (e) { return jsonResp({ ok: false, error: "Invalid JSON" }, 400); }

  const {
    query = "",
    audioBase64 = "",
    audioMime = "",
    history = [],
    candidates = [],
    categories = [],
    lastShown = [],
    currentProduct = null,
    settings = {}
  } = body;

  const { geminiKey, groqKey, orKey } = getKeys(env);
  if (!geminiKey && !groqKey && !orKey) return jsonResp({ ok: false, noKey: true }, 200);

  // ১. কাস্টমারের আসল অডিও শুনে নির্ভুলভাবে বাংলা ও ইংরেজি শব্দ বোঝা
  if (audioBase64 && geminiKey) {
    const cleanMime = String(audioMime || "audio/webm").split(";")[0].trim();
    const audioPrompt = `Listen carefully to the Bangladeshi customer speaking in Bengali, Banglish, or English while shopping on "CHITRO MART BD".
Store Categories: ${JSON.stringify(categories)}
${currentProduct ? `Currently viewing: ${currentProduct.name}` : ""}
${lastShown.length ? `Recently shown: ${lastShown.map(x => `#${x.num} ${x.name}`).join(", ")}` : ""}

Rules:
1. Transcribe EXACTLY what the customer said into "heard_text" (Bengali or English). NEVER invent unrelated words like "দুবাই" unless they actually said Dubai!
2. Extract 1 to 4 accurate English/Bengali product search keywords into "search_keywords" (e.g. ঘড়ি -> ["watch","smart watch"]; আল্ট্রা ঘড়ি -> ["ultra","watch"]; ব্লুটুথ -> ["bluetooth","earbuds","headphone","wireless"]; হুডি -> ["hoodie","jacket"]; আবায়া/বোরকা -> ["abaya","borka"]; কাতুয়া -> ["katua"]; প্যান্ট -> ["pant"]).
3. If a budget/price limit is mentioned (e.g. "৫০০ টাকার নিচে"), put integer in "max_price", else 0.
4. If the audio is silent, breathing, or unintelligible noise, set "unclear": true.
Output ONLY valid JSON:
{"heard_text":"","search_keywords":[],"max_price":0,"unclear":false}`;

    const audioModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"];
    for (const mdl of audioModels) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: audioPrompt }, { inline_data: { mime_type: cleanMime, data: audioBase64 } }] }],
            generationConfig: { temperature: 0.1, responseMimeType: "application/json" }
          })
        });
        const j = await res.json();
        const raw = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (res.ok && raw) {
          const parsed = safeJsonParse(raw);
          if (parsed) return jsonResp({ ok: true, step: "transcribe", data: parsed, provider: mdl }, 200);
        }
      } catch (e) {}
    }
    return jsonResp({ ok: false, error: "Audio failed" }, 200);
  }

  if (!String(query).trim()) return jsonResp({ ok: false, error: "Empty query" }, 400);

  // ২. স্মার্ট ডিসিশন ও অ্যাকশন তৈরি
  const systemPrompt = `You are Chitra (চিত্রা), the sweet, polite, smart Bangladeshi female shop assistant of "CHITRO MART BD".
Store Info:
- Dhaka, Gazipur, Narayanganj delivery: ৳${settings.dhakaCharge || 70} (24-48h). Rest of 64 districts: ৳${settings.outsideCharge || 130} (48-72h).
- Payment: Cash on Delivery (COD), bKash, Nagad.
- Categories: ${JSON.stringify(categories)}
${currentProduct ? `- Currently open Product Details: ${JSON.stringify(currentProduct)}` : ""}
${lastShown.length ? `- Products currently visible (#1, #2...): ${JSON.stringify(lastShown)}` : ""}
- Top matching real store products: ${JSON.stringify(candidates)}

RULES:
1. Reply in warm, natural, short spoken Bengali (1-2 crisp sentences max, no *, #, emojis, or links).
2. If customer says salam/hello, reply warmly ("ওয়ালাইকুমুস সালাম!" / "আসসালামু আলাইকুম!").
3. Choose the exact right "action":
   - "SHOW_PRODUCTS": Customer wants to see/search products. Set "main_ids" to ALL genuinely relevant IDs from candidates (do NOT include unrelated items!), "search_label" (short Bengali label), and "sort" ("low" | "high" | "").
   - "OPEN_DETAILS": Customer asks for details/photos of a specific product (#1, #2, or name). Set "target_product_id".
   - "OPEN_ORDER": Customer wants to buy/order a product. Set "target_product_id", optional "size", optional "district", optional "thana".
   - "ADD_TO_CART": Add product to cart. Set "target_product_id" and optional "size".
   - "FILTER_CATEGORY": Browse a full category from Categories. Set "category" to exact name.
   - "RESET_STORE": Customer says "সব প্রোডাক্ট দেখাও" or "হোমে যাও".
   - "TRACK_ORDER": Customer asks where their order is or gives Order ID ("CM-..."). Set "order_id" if spoken.
   - "OPEN_CART" | "OPEN_WISHLIST" | "OPEN_WHATSAPP" | "NONE".
4. NEVER invent product_ids! Use ONLY exact "id" values from candidates, lastShown, or currentProduct.
5. Output ONLY raw JSON:
{"reply_bn":"","action":"NONE","main_ids":[],"search_label":"","sort":"","target_product_id":"","size":"","district":"","thana":"","category":"","order_id":""}`;

  const userMessage = `Customer said: "${query}"`;

  if (geminiKey) {
    const gModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"];
    const contents = [
      ...history.slice(-6).map(h => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: String(h.text || "") }] })),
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
    for (const mdl of ["openai/gpt-oss-20b", "meta-llama/llama-4-scout-17b-16e-instruct"]) {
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
    for (const mdl of ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"]) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: cleanText }] }],
            generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } } } }
          })
        });
        const j = await res.json();
        const inline = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (res.ok && inline && inline.data) {
          const bytes = base64ToBytes(inline.data);
          const mime = String(inline.mimeType || "").toLowerCase();
          const outBytes = (mime.includes("mpeg") || mime.includes("mp3") || mime.includes("wav")) ? bytes : pcmToWav(bytes, Number((mime.match(/rate=(\d+)/) || [])[1]) || 24000);
          const outType = mime.includes("mpeg") || mime.includes("mp3") ? "audio/mpeg" : "audio/wav";
          const resp = new Response(outBytes, { headers: { "Content-Type": outType, "Cache-Control": "public, max-age=86400", "X-Voice-Engine": mdl } });
          context.waitUntil(cache.put(cacheKey, resp.clone()));
          return resp;
        }
      } catch (e) {}
    }
  }

  try {
    const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bn&q=${encodeURIComponent(cleanText.slice(0, 190))}`;
    const gRes = await fetch(gUrl, { headers: { "User-Agent": "Mozilla/5.0", "Referer": "https://translate.google.com/" } });
    if (gRes.ok) {
      const resp = new Response(await gRes.arrayBuffer(), { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" } });
      context.waitUntil(cache.put(cacheKey, resp.clone()));
      return resp;
    }
  } catch (e) {}

  return new Response("TTS unavailable", { status: 502 });
}

function base64ToBytes(b64) {
  const bin = atob(b64), arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function pcmToWav(pcmBytes, sampleRate = 24000) {
  const header = new ArrayBuffer(44), view = new DataView(header);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, "RIFF"); view.setUint32(4, 36 + pcmBytes.length, true); ws(8, "WAVE"); ws(12, "fmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  ws(36, "data"); view.setUint32(40, pcmBytes.length, true);
  const wav = new Uint8Array(44 + pcmBytes.length);
  wav.set(new Uint8Array(header), 0); wav.set(pcmBytes, 44);
  return wav;
}

async function callOpenAiCompat(url, key, model, sysPrompt, history, userMsg) {
  const messages = [
    { role: "system", content: sysPrompt },
    ...history.slice(-6).map(h => ({ role: h.role === "assistant" ? "assistant" : "user", content: String(h.text || "") })),
    { role: "user", content: userMsg }
  ];
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` }, body: JSON.stringify({ model, temperature: 0.2, messages }) });
  const j = await res.json();
  const raw = j?.choices?.[0]?.message?.content;
  return (res.ok && raw) ? safeJsonParse(raw) : null;
}

function safeJsonParse(txt) {
  try {
    const s = String(txt || "").trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const m = s.match(/\{[\s\S]*\}/);
    return JSON.parse(m ? m[0] : s);
  } catch (e) { return null; }
}

function jsonResp(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
