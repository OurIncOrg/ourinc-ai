import nodemailer from "nodemailer";

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    const account = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: { user: account.user, pass: account.pass },
    });
    console.log(`📧  Ethereal test account: ${account.user} / ${account.pass}`);
  }

  return transporter;
}

export async function sendVerificationEmail(email, name, token) {
  const t = await getTransporter();
  const info = await t.sendMail({
    from: process.env.SMTP_FROM || '"OurInc AI" <noreply@ourinc.ai>',
    to: email,
    subject: "Your OurInc AI verification code",
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px">
        <p style="margin:0 0 8px;font-size:13px;color:#64748b;letter-spacing:.06em;text-transform:uppercase">OurInc AI Glossary</p>
        <h2 style="margin:0 0 24px;font-size:22px;color:#0f172a">Hi ${name} 👋</h2>
        <p style="margin:0 0 20px;color:#334155">Use this 6-digit code to verify your account:</p>
        <div style="font-size:36px;font-weight:700;letter-spacing:10px;text-align:center;padding:24px;
                    background:#0f172a;color:#14b8a6;border-radius:10px;font-family:monospace">
          ${token}
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:#94a3b8">
          Expires in 1 hour. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  if (!process.env.SMTP_HOST) {
    console.log(`🔑  Verification code for ${email}: ${token}`);
    console.log(`📬  Preview: ${nodemailer.getTestMessageUrl(info)}`);
  }
}
