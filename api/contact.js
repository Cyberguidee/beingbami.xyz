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
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f5f5f2;color:#121212;font-family:'Outfit',Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f2;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid rgba(47,95,208,0.18);">
        <tr><td style="padding:24px 28px;border-bottom:1px solid rgba(47,95,208,0.18);">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="width:28px;height:28px;background:#c93c30;"></td><td style="width:4px;"></td>
            <td style="width:28px;height:28px;background:#1f7a4d;"></td><td style="width:12px;"></td>
            <td style="font-size:14px;letter-spacing:0.04em;color:#121212;font-weight:600;">beingbami.xyz</td>
          </tr><tr style="height:4px;"><td></td><td></td><td></td><td></td><td></td></tr><tr>
            <td style="width:28px;height:28px;background:#8a6400;"></td><td style="width:4px;"></td>
            <td style="width:28px;height:28px;background:#2f5fd0;"></td><td></td><td></td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:28px;">
          <p style="margin:0 0 20px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6d6d6d;">New project brief</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.6;">
            <tr><td style="padding:0 0 12px;color:#6d6d6d;width:120px;vertical-align:top;">Name</td><td style="padding:0 0 12px;color:#121212;font-weight:500;">${esc(n)}</td></tr>
            <tr><td style="padding:0 0 12px;color:#6d6d6d;vertical-align:top;">Email</td><td style="padding:0 0 12px;color:#121212;"><a href="mailto:${esc(e)}" style="color:#2f5fd0;text-decoration:none;">${esc(e)}</a></td></tr>
            <tr><td style="padding:0 0 12px;color:#6d6d6d;vertical-align:top;">Type</td><td style="padding:0 0 12px;color:#121212;">${esc(t)}</td></tr>
          </table>
          <div style="margin-top:8px;padding-top:20px;border-top:1px solid rgba(47,95,208,0.18);">
            <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6d6d6d;">Message</p>
            <p style="margin:0;font-size:14px;line-height:1.7;color:#121212;white-space:pre-wrap;">${esc(m)}</p>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: e, subject, text, html }),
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
