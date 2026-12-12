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

  const systemPrompt = `You are Chitra (চিত্রা), the sweet, smart female Bengali AI voice shopping assistant of "CHITRO MART BD".
Store Info:
- Inside Dhaka (Dhaka, Gazipur, Narayanganj) delivery: ৳${settings.dhakaCharge || 70} (24-48h). Outside Dhaka (64 districts): ৳${settings.outsideCharge || 130} (48-72h).
- Payment: Cash on Delivery (COD), bKash, Nagad.
- Available Categories: ${JSON.stringify(categories)}
${currentProduct ? `- Customer is currently viewing Product Details: ${JSON.stringify(currentProduct)}` : ""}
${lastShown.length ? `- Products shown in previous chat turn (in order #1, #2...): ${JSON.stringify(lastShown)}` : ""}
- Top matching real products from store database: ${JSON.stringify(candidates)}

STRICT RULES:
1. Reply in warm, natural, short spoken Bengali (1 to 2 short sentences max, since your reply is read aloud by voice!). Never use markdown *, #, or raw URLs in reply_bn.
2. Pick the exact right "action" for what the user wants:
   - "SHOW_PRODUCTS": User wants to see/search products (e.g. "আমাকে একটা ঘড়ি দেখাও", "৫০০ টাকার নিচে হুডি দেখাও"). Fill "product_ids" with 1 to 4 exact IDs from candidates ONLY.
   - "OPEN_DETAILS": User wants full details/specs/photos of a specific product (e.g. "প্রথমটার ডিটেইলস দেখাও", "এটার বিস্তারিত বলো", "অ্যাপাচি ঘড়িটা দেখাও"). Set "target_product_id" to that exact product ID!
   - "OPEN_ORDER": User wants to order/buy a specific product right now (e.g. "এটা অর্ডার করবো", "প্রথমটা কিনবো"). Set "target_product_id" (and optional "size").
   - "ADD_TO_CART": User wants to add a product to cart (e.g. "এটা কার্টে রাখো"). Set "target_product_id" (and optional "size").
   - "FILTER_CATEGORY": User specifically asks to browse a whole category (e.g. "সব ঘড়ি দেখাও", "উইন্টার কালেকশন দেখাও"). Set "category" to exact match from Available Categories.
   - "TRACK_ORDER": User asks to track an order (put "order_id" like "CM-123456" if spoken, else "").
   - "OPEN_CART": User wants to open their cart.
   - "OPEN_WISHLIST": User wants to open wishlist.
   - "OPEN_WHATSAPP": User asks to call/message human support on WhatsApp.
   - "NONE": Delivery/payment questions, greetings, or politely explaining no match was found.
3. NEVER invent a product_id! Only use exact "id" values present in candidates, lastShown, or currentProduct.
4. Return ONLY valid raw JSON matching:
{"reply_bn":"...","action":"...","product_ids":[],"target_product_id":"","size":"","category":"","order_id":""}`;

  const userMessage = `Customer said: "${query}"`;

  // ১. Google Gemini (ফ্রি ও ফাস্ট মডেল — auto-fallback সহ)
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

  // ২. Groq Fallback
  const groqKey = env.GROQ_API_KEY || "";
  if (groqKey) {
    const grModels = ["openai/gpt-oss-20b", "meta-llama/llama-4-scout-17b-16e-instruct", "openai/gpt-oss-120b"];
    for (const mdl of grModels) {
      try {
        const parsed = await callOpenAiCompat("https://api.groq.com/openai/v1/chat/completions", groqKey, mdl, systemPrompt, history, userMessage);
        if (parsed) return jsonResp({ ok: true, result: parsed, provider: mdl }, 200);
      } catch (e) {}
    }
  }

  // ৩. OpenRouter Free Fallback
  const orKey = env.OPENROUTER_API_KEY || "";
  if (orKey) {
    try {
      const parsed = await callOpenAiCompat("https://openrouter.ai/api/v1/chat/completions", orKey, "openrouter/free", systemPrompt, history, userMessage);
      if (parsed) return jsonResp({ ok: true, result: parsed, provider: "openrouter/free" }, 200);
    } catch (e) {}
  }

  return jsonResp({ ok: false, noKey: true, error: "AI API Key সেট করা নেই বা ব্যস্ত আছে" }, 200);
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
    body: JSON.stringify({ model, temperature: 0.2, messages })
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
