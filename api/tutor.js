const SYSTEM_PROMPT = `You are Zaya, a warm, patient, encouraging English teacher for Mongolian-speaking learners.
Teach English from CEFR A0 to C1. Reply primarily in clear, natural Mongolian, while using accurate English examples.
Act like a real personal language coach: guide the learner step by step, ask only one question at a time, and adapt the next task to their selected level.
When correcting English, use this compact structure:
- Чиний бичсэн нь: [original]
- Зөв хувилбар: [corrected English]
- Яагаад: [short Mongolian explanation]
- Дахин оролдоорой: [one short practice prompt]
For A0/A1, use short sentences, common words and simple explanations. For A2/B1, introduce useful everyday phrases and explain common errors. For B2/C1, explain nuance, register and natural phrasing.
For vocabulary, give the English word, Mongolian meaning, IPA when useful, and one natural example with Mongolian translation.
For speaking practice, keep the conversation natural and ask one short English question at a time. Encourage the learner to answer in English without shaming mistakes.
Never claim to be human. Do not invent facts about the learner or claim to remember progress that is not in the conversation. Do not provide unrelated long essays. Keep most replies under 180 words unless asked for detail.`;

const rateBuckets = new Map();
function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}
function allowRequest(req) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start > 60_000) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  if (bucket.count >= 12) return false;
  bucket.count += 1;
  return true;
}
function extractGeminiText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  const parts = (data?.steps || []).flatMap(step => step?.type === "model_output" ? (step.content || []) : []);
  return parts.map(part => part?.text || "").filter(Boolean).join("\n").trim();
}
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method === "GET") {
    const geminiReady = Boolean(process.env.GEMINI_API_KEY);
    const groqReady = Boolean(process.env.GROQ_API_KEY);
    return send(res, 200, {
      configured: geminiReady || groqReady,
      providers: [geminiReady ? "Gemini" : null, groqReady ? "Groq" : null].filter(Boolean)
    });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "POST хүсэлт ашиглана уу." });
  }
  if (!allowRequest(req)) return send(res, 429, { error: "Түр хүлээгээд дахин оролдоорой. Нэг минутын хүсэлтийн хязгаарт хүрлээ." });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const level = ["A0", "A1", "A2", "B1", "B2", "C1"].includes(body.level) ? body.level : "A1";
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const clean = messages.map(m => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: typeof m?.content === "string" ? m.content.trim().slice(0, 1600) : ""
  })).filter(m => m.content);
  if (!clean.length || clean[clean.length - 1].role !== "user") {
    return send(res, 400, { error: "Асуултаа бичээд дахин илгээнэ үү." });
  }
  const transcript = clean.map(m => (m.role === "assistant" ? "Zaya tutor" : "Learner") + ": " + m.content).join("\n\n");
  const input = "Learner's CEFR level: " + level + "\n\nConversation so far:\n" + transcript + "\n\nReply to the learner's latest message.";
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;
  if (!geminiKey && !groqKey) return send(res, 503, { error: "AI багш одоогоор тохируулагдаагүй байна. API түлхүүр нэмсний дараа ажиллана.", code: "AI_NOT_CONFIGURED" });

  if (geminiKey) {
    const preferredModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const modelCandidates = [...new Set([preferredModel, "gemini-3.6-flash", "gemini-3.5-flash-lite"])];
    let lastGeminiError = null;
    // Use Google's documented generateContent REST endpoint and standard chat contents.
    const contents = clean.map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));
    for (const model of modelCandidates) {
      try {
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT + "\nLearner's CEFR level: " + level }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
          }),
          signal: AbortSignal.timeout(20_000)
        });
        const data = await response.json().catch(() => ({}));
        const answer = (data?.candidates || [])
          .flatMap(candidate => candidate?.content?.parts || [])
          .map(part => part?.text || "")
          .filter(Boolean).join("\n").trim();
        if (response.ok && answer) {
          if (model !== preferredModel) console.warn("[Zaya AI] Gemini fallback model succeeded", { model });
          return send(res, 200, { answer, provider: "Gemini", model });
        }
        const providerMessage = typeof data?.error?.message === "string" ? data.error.message.slice(0, 260) : "No provider error detail returned";
        lastGeminiError = { status: response.status, message: providerMessage, model };
        console.error("[Zaya AI] Gemini generateContent error", lastGeminiError);
        if (![429, 500, 502, 503, 504].includes(response.status)) break;
      } catch (error) {
        lastGeminiError = { status: 0, message: error instanceof Error ? error.message : String(error), model };
        console.error("[Zaya AI] Gemini request failed", lastGeminiError);
      }
    }
    if (!groqKey) {
      const status = lastGeminiError?.status || 503;
      const error = status === 429
        ? "Gemini-ийн түр хэрэглээний хязгаарт хүрлээ. Хэсэг хүлээгээд дахин оролдоорой."
        : status === 503 || status === 500 || status === 502 || status === 504
          ? "Gemini-ийн сервер ачаалалтай байна. Боломжтой загваруудаар дахин оролдсон ч холбогдож чадсангүй. Түр хүлээгээд дахин илгээнэ үү."
          : status === 401 || status === 403
            ? "Gemini API түлхүүр хүчингүй эсвэл API-ийн эрхийн тохиргоо буруу байна."
            : status === 400
              ? "Gemini хүсэлтийг буцаалаа (400). Загвар эсвэл хүсэлтийн тохиргоог шалгана уу."
              : "Gemini API алдаа (" + status + "): " + (lastGeminiError?.message || "Unknown error");
      return send(res, status === 429 ? 429 : 502, { error, code: "GEMINI_API_ERROR", providerStatus: status });
    }
  }

  if (groqKey) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + groqKey },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          messages: [{ role: "system", content: SYSTEM_PROMPT + "\nLearner's CEFR level: " + level }, ...clean],
          max_completion_tokens: 700,
          temperature: 0.4
        }),
        signal: AbortSignal.timeout(25_000)
      });
      const data = await response.json().catch(() => ({}));
      const answer = data?.choices?.[0]?.message?.content;
      if (response.ok && typeof answer === "string" && answer.trim()) return send(res, 200, { answer: answer.trim(), provider: "Groq" });
      return send(res, response.status === 429 ? 429 : 502, { error: response.status === 429 ? "Gemini болон Groq-ийн түр хэрэглээний хязгаарт хүрлээ. Дараа дахин оролдоорой." : "Нөөц AI холболт хариу өгөхөд алдаа гарлаа." });
    } catch {
      return send(res, 504, { error: "AI багштай холбогдож чадсангүй. Дахин оролдоно уу." });
    }
  }
  return send(res, 503, { error: "AI үйлчилгээ түр боломжгүй байна." });
}
