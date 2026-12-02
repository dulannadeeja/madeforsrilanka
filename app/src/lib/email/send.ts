import "server-only";

export type Mail = { to: string; subject: string; html: string; text: string; key?: string };
export type MailResult = { sent: true; id: string } | { sent: false; reason: string };

/**
 * Sends one email through Resend (https://resend.com). On only when RESEND_API_KEY is set in Vercel.
 * Without it nothing is sent: the booking still works and My booking shows everything.
 * EMAIL_FROM is the sender; the domain in it must be verified in Resend.
 * `key` stops the same email going out twice (Resend's idempotency key).
 */
export async function sendMail(m: Mail, env: Record<string, string | undefined> = process.env, fetcher: typeof fetch = fetch): Promise<MailResult> {
  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, reason: "not set up" };
  try {
    const res = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...(m.key ? { "Idempotency-Key": m.key } : {}) },
      body: JSON.stringify({
        from: env.EMAIL_FROM || "MadeForSriLanka <hello@madeforsrilanka.com>",
        to: [m.to], subject: m.subject, html: m.html, text: m.text,
        ...(env.EMAIL_REPLY_TO ? { reply_to: env.EMAIL_REPLY_TO } : {}),
      }),
    });
    if (!res.ok) { const why = `Resend ${res.status}: ${(await res.text()).slice(0, 200)}`; console.error("email not sent:", why); return { sent: false, reason: why }; }
    const j = (await res.json()) as { id?: string };
    return { sent: true, id: j.id ?? "" };
  } catch (e) {
    console.error("email not sent:", e);
    return { sent: false, reason: String(e) };
  }
}
