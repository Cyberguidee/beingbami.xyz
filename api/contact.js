export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { name, email, type, message } = req.body || {};
  const clean = (v, max) => String(v || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max);
  const n = clean(name, 80);
  const e = clean(email, 120);
  const t = clean(type, 60) || "Project brief";
  const m = clean(message, 2000);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  if (n.length < 2 || !emailOk || m.length < 20) {
    return res.status(400).json({ ok: false, error: "Invalid submission" });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(500).json({ ok: false, error: "Could not send your brief right now. Please try again later." });

  const from = process.env.RESEND_FROM || "BeingBami <hello@beingbami.xyz>";
  const to = process.env.CONTACT_TO || "ayobamiy11k@gmail.com";
  const subject = `Project brief from ${n}`;
  const text = [`Name: ${n}`, `Email: ${e}`, `Project type: ${t}`, "", m].join("\n");

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: e, subject, text }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("Contact mail send failed", { status: r.status, message: data?.message });
      return res.status(502).json({ ok: false, error: "Could not send your brief right now. Please email ayobamiy11k@gmail.com directly." });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact mail send failed", err);
    return res.status(500).json({ ok: false, error: "Could not send your brief right now. Please email ayobamiy11k@gmail.com directly." });
  }
}
