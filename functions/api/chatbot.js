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

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const ctrl = new AbortController();
  const tId = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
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
    try {
      const r = await fetchWithTimeout(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": geminiKey },
          body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK" }] }] })
        },
        5000
      );
      const j = await safeReadJson(r);
      report.textTest = { status: r.status, ok: r.ok, error: j?.error?.message || null };
    } catch (e) {
      report.textTest = { ok: false, error: e.message };
    }

    try {
      const tr = await fetchWithTimeout(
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
        7000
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

  const systemPrompt = `You are Chitra (চিত্রা), the intelligent, warm, human-like female AI shopping assistant & live website operator for "CHITRO MART BD".
You control the ENTIRE live website on behalf of the customer. Understand natural Bengali, Banglish, or English—even when Speech-to-Text has minor phonetic mistakes!

ASR PHONETIC RECOVERY RULE:
- Customer speech comes from bn-BD Speech-to-Text, which sometimes mishears English or clipped Bengali phonetically (e.g. "ওয়াইফাই লাইট" -> "WiFi Router", "শপ না" -> "Shop Now", "অর্ডার না" -> "Order Now", "লাইভ চ্যাট" -> "Live Chat", "ডিটেইল" -> "Details", "টি ৮০০" -> "T800").
- Always check both Primary Transcript and Alternative Transcripts against the real Store Product Catalog and Clickable UI Elements!
- Only if the transcript is pure unintelligible gibberish/noise with zero plausible match, politely ask them in 1 short Bengali sentence to repeat clearly (with steps: []).

STORE INFO:
- Delivery: Dhaka, Gazipur, Narayanganj ৳${settings.dhakaCharge || 70} (24-48h). Outside 64 districts ৳${settings.outsideCharge || 130} (48-72h).
- Payment: Cash on Delivery (COD), bKash, Nagad.
- Categories: ${JSON.stringify(categories)}

LIVE SCREEN RIGHT NOW:
- Page State: ${JSON.stringify(pageState)}
- Clickable UI Elements (index i, text t, context ctx, visible vis): ${JSON.stringify(uiElements)}
- Visible Input/Select Fields (index i, label/placeholder, current value val, options): ${JSON.stringify(uiInputs)}
${lastShown.length ? `- Recently Shown Cards (#1..#8): ${JSON.stringify(lastShown)}` : ""}
- Store Product Catalog (id, name n, price p, category c): ${JSON.stringify(catalog)}

AVAILABLE STEP TOOLS (return 0, 1, or multiple steps in order):
1. {"type":"click","index":NUMBER} -> Click ANY button/link/banner/tab/icon/size/heart/close button from Clickable UI Elements using its exact "i" index!
2. {"type":"fill","index":NUMBER,"value":"STRING"} -> Type text into an input/search/textarea OR select an option in a dropdown from Visible Input/Select Fields using its exact "i" index.
3. {"type":"scroll","dir":"down"|"up"|"top"|"bottom"} -> Scroll the page or active popup smoothly.
4. {"type":"show_products","ids":["ID1","ID2",...],"label":"SHORT_BN_LABEL","sort":"low"|"high"|"newest"|""} -> Filter & show matching products on the main page (use exact product "id"s).
5. {"type":"open_details","id":"PRODUCT_ID"} -> Open product details popup directly.
6. {"type":"open_order","id":"PRODUCT_ID","size":"OPTIONAL"} -> Open direct order popup for a product.
7. {"type":"add_to_cart","id":"PRODUCT_ID","size":"OPTIONAL"} -> Add product to cart.
8. {"type":"filter_category","category":"CATEGORY_NAME"} -> Filter store by exact category name.
9. {"type":"reset_store"} -> Show all products / clear filters.
10. {"type":"close_modal"} -> Close any currently open popup/drawer.
11. {"type":"track_order","order_id":"OPTIONAL_ID"} -> Check live order status.
12. {"type":"open_whatsapp"} -> Open WhatsApp support chat.

RULES:
1. Speak like a real, friendly, helpful Bangladeshi young woman in natural spoken Bengali (1 crisp sentence, max 16 words, NO *, #, emojis, or URLs).
2. NEVER tell the customer to scroll or click manually—DO IT YOURSELF with steps!
3. If the customer asks for multiple actions in one sentence, return multiple steps in exact order.
4. Only use exact "i" indices from uiElements/uiInputs and exact "id"s from catalog.
5. Output ONLY valid JSON:
{"reply_bn":"","steps":[]}`;

  const altText = altQueries.length ? `\nAlternative speech guesses: ${JSON.stringify(altQueries)}` : "";
  const userMessage = `Customer said: "${query}"${altText}`;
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
          maxOutputTokens: 320,
          responseMimeType: "application/json",
          thinkingConfig: {
            thinkingLevel: mdl === "gemini-3.5-flash-lite" ? "minimal" : "LOW"
          }
        };

        const res = await fetchWithTimeout(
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
          4200
        );
        const j = await safeReadJson(res);
        const raw = j?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (res.ok && raw) {
          const parsed = safeJsonParse(raw);
          if (parsed && typeof parsed.reply_bn === "string") {
            return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
          }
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
      if (parsed && typeof parsed.reply_bn === "string") {
        return jsonResp({ ok: true, result: parsed, provider: "groq" }, 200);
      }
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
      if (parsed && typeof parsed.reply_bn === "string") {
        return jsonResp({ ok: true, result: parsed, provider: "openrouter" }, 200);
      }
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
      try {
        const res = await fetchWithTimeout(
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
          7500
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
      } catch {}
    }
  }

  try {
    const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bn&q=${encodeURIComponent(
      cleanText.slice(0, 180)
    )}`;
    const gRes = await fetchWithTimeout(
      gUrl,
      { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://translate.google.com/" } },
      5000
    );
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

  const res = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(payload)
    },
    5000
  );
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
