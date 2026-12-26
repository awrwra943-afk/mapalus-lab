// Cloudflare Worker. Simpan GEMINI_API_KEY sebagai Secret. Isi ALLOW_ORIGIN, mis. https://namaanda.github.io
export default {
  async fetch(req, env) {
    const h = {"Access-Control-Allow-Origin": env.ALLOW_ORIGIN, "Access-Control-Allow-Headers": "Content-Type", "Content-Type": "application/json"};
    if (req.method === "OPTIONS") return new Response(null, {headers: h});
    if (req.method !== "POST" || req.headers.get("Origin") !== env.ALLOW_ORIGIN) return new Response("{}", {status: 403, headers: h});
    const {system, messages} = await req.json();
    const model = env.MODEL || "gemini-3.5-flash-lite";
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: {"Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY},
      body: JSON.stringify({systemInstruction: {parts: [{text: system}]}, contents: messages.slice(-10).map(m => ({role: m.role, parts: [{text: String(m.text).slice(0, 1500)}]}))})
    });
    const d = await r.json();
    const text = d.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    return new Response(JSON.stringify({text}), {status: r.ok ? 200 : 502, headers: h});
  }
};
