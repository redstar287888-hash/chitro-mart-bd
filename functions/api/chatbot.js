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

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 4200) {
  const ctrl = new AbortController();
  const tId = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: null, error: e.message || "timeout" };
  } finally {
    clearTimeout(tId);
  }
}

async function fetchBufferWithTimeout(url, options = {}, timeoutMs = 5500) {
  const ctrl = new AbortController();
  const tId = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  } finally {
    clearTimeout(tId);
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
    const r = await fetchJsonWithTimeout(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK" }] }] })
      },
      4500
    );
    report.textTest = { status: r.status, ok: r.ok, error: r.data?.error?.message || r.error || null };

    const tr = await fetchJsonWithTimeout(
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
      },
      6000
    );
    report.ttsTest = {
      status: tr.status,
      ok: tr.ok && !!tr.data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data,
      error: tr.data?.error?.message || tr.error || null
    };
  }

  return jsonResp(report, 200);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const { geminiKey, groqKey, orKey } = getKeys(env);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResp({ ok: false, error: "Invalid JSON" }, 400);
  }

  const query = String(body?.query || "").trim();
  const altQueries = Array.isArray(body?.altQueries) ? body.altQueries : [];
  const history = Array.isArray(body?.history) ? body.history : [];
  const pageState = body?.pageState && typeof body.pageState === "object" ? body.pageState : {};
  const uiElements = Array.isArray(body?.uiElements) ? body.uiElements : [];
  const uiInputs = Array.isArray(body?.uiInputs) ? body.uiInputs : [];
  const catalog = Array.isArray(body?.catalog) ? body.catalog : [];
  const categories = Array.isArray(body?.categories) ? body.categories : [];
  const lastShown = Array.isArray(body?.lastShown) ? body.lastShown : [];
  const settings = body?.settings && typeof body.settings === "object" ? body.settings : {};

  if (!geminiKey && !groqKey && !orKey) {
    return jsonResp({ ok: false, noKey: true }, 200);
  }
  if (!query) {
    return jsonResp({ ok: false, error: "Empty query" }, 400);
  }

  const systemPrompt = `You are Chitra (চিত্রা), fast, helpful female AI shopping assistant & live website operator for "CHITRO MART BD" (Bangladesh).
Store Info: Dhaka/Gazipur/Narayanganj delivery ৳${settings.dhakaCharge || 70} (24-48h), outside ৳${settings.outsideCharge || 130} (48-72h). Payment: COD, bKash, Nagad.
Categories: ${categories.join(", ")}
Page State: ${JSON.stringify(pageState)}
Visible UI Buttons (idx|label|context):
${uiElements.join("\n")}
Visible Inputs (idx|tag|label|val|options):
${uiInputs.join("\n")}
${lastShown.length ? `Shown Cards: ${lastShown.map((x) => `#${x.num}:${x.name}(৳${x.price})`).join(", ")}` : ""}
Catalog (id|name|price|cat):
${catalog.join("\n")}

STEP TOOLS:
- {"type":"click","index":NUM,"label":"BUTTON_NAME"} -> Click any button/link/category/banner/icon from Visible UI Buttons.
- {"type":"fill","index":NUM,"value":"STR"} -> Type into an input/search box or select dropdown.
- {"type":"scroll","dir":"down"|"up"|"top"|"bottom"} -> Scroll page or modal.
- {"type":"show_products","ids":["ID"],"search_term":"KEYWORD","label":"BN_LABEL","sort":"low"|"high"|"newest"|""} -> Show matching products on page. Put a concise English/Bengali search_term (e.g. "watch", "hoodie", "mask", "router").
- {"type":"open_details","id":"ID"} | {"type":"open_order","id":"ID","size":""} | {"type":"add_to_cart","id":"ID","size":""}
- {"type":"filter_category","category":"NAME"} | {"type":"reset_store"} | {"type":"close_modal"} | {"type":"track_order","order_id":""} | {"type":"open_whatsapp"}

STRICT TRUTHFULNESS & BANGLISH RULES:
1. Understand Bengali, Banglish ("amak kicu watch dekhaw", "laiv chat", "niche jao", "ordar nao"), and English.
2. NEVER lie or hallucinate! If a requested product (e.g. "butterfly watch") is NOT in Catalog, DO NOT open another random product—say politely in Bengali that this item is not in stock right now and return steps: [].
3. Only state the EXACT product name from Catalog in "reply_bn" when opening or showing a product.
4. Never tell customer to click/scroll manually—execute via "steps"!
5. Reply in 1 short warm spoken Bengali sentence (5-14 words, NO *, #, emojis, URLs).
Output ONLY JSON: {"reply_bn":"","steps":[]}`;

  const altText = altQueries.length ? ` (Alt: ${JSON.stringify(altQueries)})` : "";
  const userMessage = `Customer said: "${query}"${altText}`;
  const errors = [];

  if (geminiKey) {
    const gModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-4-hydrogen"];
    const contents = history.slice(-3).map((h) => ({
      role: h?.role === "assistant" ? "model" : "user",
      parts: [{ text: String(h?.text || "") }]
    }));
    contents.push({ role: "user", parts: [{ text: userMessage }] });

    for (const mdl of gModels) {
      const generationConfig = {
        maxOutputTokens: 220,
        responseMimeType: "application/json",
        thinkingConfig: {
          thinkingLevel: mdl === "gemini-3.5-flash-lite" ? "minimal" : "LOW"
        }
      };
      if (mdl !== "gemini-3.5-flash-lite") generationConfig.temperature = 0.15;

      const r = await fetchJsonWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig
          })
        },
        3600
      );

      const raw = r.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (r.ok && raw) {
        const parsed = safeJsonParse(raw);
        if (parsed && typeof parsed.reply_bn === "string") {
          return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
        }
      }
      errors.push(`${mdl}:${r.status || r.error}`);
    }
  }

  if (groqKey) {
    const parsed = await callOpenAiCompat(
      "https://api.groq.com/openai/v1/chat/completions",
      groqKey,
      "openai/gpt-oss-20b",
      systemPrompt,
      history,
      userMessage
    );
    if (parsed && typeof parsed.reply_bn === "string") {
      return jsonResp({ ok: true, result: parsed, provider: "groq" }, 200);
    }
    errors.push("groq:failed");
  }

  if (orKey) {
    const parsed = await callOpenAiCompat(
      "https://openrouter.ai/api/v1/chat/completions",
      orKey,
      "google/gemini-3.5-flash-lite",
      systemPrompt,
      history,
      userMessage
    );
    if (parsed && typeof parsed.reply_bn === "string") {
      return jsonResp({ ok: true, result: parsed, provider: "openrouter" }, 200);
    }
    errors.push("openrouter:failed");
  }

  return jsonResp({ ok: false, noKey: false, error: "AI providers failed", details: errors }, 502);
}

async function handleGirlVoiceTts(request, env, rawText, context) {
  const cleanText = rawText
    .replace(/<[^>]*>/g, " ")
    .replace(/[*_#`~]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  if (!cleanText) return new Response("Empty", { status: 400, headers: CORS_HEADERS });

  const url = new URL(request.url);
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}${url.pathname}?tts=${encodeURIComponent(cleanText)}`);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const { geminiKey } = getKeys(env);
  if (geminiKey) {
    for (const mdl of ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"]) {
      const r = await fetchJsonWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`,
        {
          method: "POST",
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
        },
        6000
      );

      const inline = r.data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (r.ok && inline?.data) {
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
    }
  }

  const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bn&q=${encodeURIComponent(
    cleanText.slice(0, 180)
  )}`;
  const gBuf = await fetchBufferWithTimeout(
    gUrl,
    { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://translate.google.com/" } },
    4500
  );
  if (gBuf) {
    const resp = new Response(gBuf, {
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

  return new Response("TTS unavailable", { status: 502, headers: CORS_HEADERS });
}

function hasRiffHeader(bytes) {
  return bytes.length >= 4 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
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
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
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

async function callOpenAiCompat(url, key, model, sysPrompt, history, userMsg) {
  const messages = [
    { role: "system", content: sysPrompt },
    ...history.slice(-3).map((h) => ({
      role: h?.role === "assistant" ? "assistant" : "user",
      content: String(h?.text || "")
    })),
    { role: "user", content: userMsg }
  ];
  const r = await fetchJsonWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, temperature: 0.15, messages, response_format: { type: "json_object" } })
    },
    4200
  );
  const raw = r.data?.choices?.[0]?.message?.content;
  return r.ok && raw ? safeJsonParse(raw) : null;
}

function safeJsonParse(txt) {
  try {
    const s = String(txt || "").trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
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
