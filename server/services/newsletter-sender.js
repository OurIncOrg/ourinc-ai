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

function renderIssueHtml(issue, unsubscribeUrl) {
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const skillUrl = `${siteUrl}/skills`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${issue.subject}</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:system-ui,-apple-system,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:32px 16px">

  <!-- Header -->
  <div style="margin-bottom:32px">
    <p style="margin:0 0 4px;font-size:11px;color:#94a3b8;letter-spacing:.08em;text-transform:uppercase">OurInc AI · ${issue.industry !== "general" ? issue.industry.charAt(0).toUpperCase() + issue.industry.slice(1) + " Edition" : "Weekly Workflow"}</p>
    <p style="margin:0;font-size:11px;color:#94a3b8">From Ahmed Ragab · Reply to this email any time</p>
  </div>

  <!-- Hook -->
  <div style="background:#ffffff;border-radius:12px;padding:28px;margin-bottom:20px;border:1px solid #e2e8f0">
    <h1 style="margin:0 0 16px;font-size:20px;color:#0f172a;line-height:1.3">${issue.subject}</h1>
    <p style="margin:0;font-size:15px;color:#334155;line-height:1.7">${issue.hook}</p>
  </div>

  <!-- Skill name badge -->
  <div style="margin-bottom:16px">
    <span style="display:inline-block;background:#0f172a;color:#14b8a6;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:4px 10px;border-radius:4px">
      Skill: ${issue.skillName}${issue.modifierName ? ` · ${issue.modifierName}` : ""}
    </span>
  </div>

  <!-- Demo Input -->
  <div style="background:#1e293b;border-radius:8px;padding:20px;margin-bottom:12px">
    <p style="margin:0 0 10px;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.06em">Input</p>
    <pre style="margin:0;font-size:13px;color:#e2e8f0;white-space:pre-wrap;word-break:break-word;font-family:'Courier New',monospace;line-height:1.6">${escapeHtml(issue.skill_demo_input)}</pre>
  </div>

  <!-- Demo Output -->
  <div style="background:#0f172a;border-radius:8px;padding:20px;margin-bottom:20px;border-left:3px solid #14b8a6">
    <p style="margin:0 0 10px;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.06em">Claude's output</p>
    <pre style="margin:0;font-size:13px;color:#cbd5e1;white-space:pre-wrap;word-break:break-word;font-family:'Courier New',monospace;line-height:1.7;direction:auto">${escapeHtml(issue.skill_demo_output)}</pre>
  </div>

  <!-- Annotation -->
  <div style="background:#f0fdf4;border-radius:8px;padding:20px;margin-bottom:20px;border-left:3px solid #22c55e">
    <p style="margin:0 0 6px;font-size:11px;color:#16a34a;font-weight:600;text-transform:uppercase;letter-spacing:.06em">What to notice</p>
    <p style="margin:0;font-size:14px;color:#166534;line-height:1.7">${issue.annotation}</p>
  </div>

  <!-- CTA -->
  <div style="text-align:center;margin:28px 0">
    <a href="${skillUrl}" style="display:inline-block;background:#14b8a6;color:#ffffff;font-size:14px;font-weight:600;padding:14px 32px;border-radius:8px;text-decoration:none">
      ${issue.cta_text || "Try this skill on the site →"}
    </a>
  </div>

  <!-- Side note -->
  <div style="background:#fefce8;border-radius:8px;padding:16px 20px;margin-bottom:32px;border-left:3px solid #eab308">
    <p style="margin:0 0 4px;font-size:11px;color:#854d0e;font-weight:600;text-transform:uppercase;letter-spacing:.06em">Side note</p>
    <p style="margin:0;font-size:14px;color:#713f12;line-height:1.6">${issue.side_note}</p>
  </div>

  <!-- Footer -->
  <div style="border-top:1px solid #e2e8f0;padding-top:20px;text-align:center">
    <p style="margin:0 0 8px;font-size:12px;color:#94a3b8">Ahmed Ragab · OurInc AI</p>
    <p style="margin:0;font-size:11px;color:#cbd5e1">
      <a href="${unsubscribeUrl}" style="color:#94a3b8;text-decoration:underline">Unsubscribe</a>
    </p>
  </div>

</div>
</body>
</html>`;
}

function renderRunResultHtml(skillSlug, resultText) {
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Your skill result — ${skillSlug}</title></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:system-ui,-apple-system,sans-serif">
<div style="max-width:600px;margin:0 auto;padding:32px 16px">

  <div style="margin-bottom:24px">
    <p style="margin:0 0 4px;font-size:11px;color:#94a3b8;letter-spacing:.08em;text-transform:uppercase">OurInc AI · Skill Result</p>
    <h2 style="margin:0;font-size:20px;color:#0f172a">Your result for <span style="color:#14b8a6">${skillSlug}</span></h2>
  </div>

  <div style="background:#0f172a;border-radius:8px;padding:24px;margin-bottom:24px;border-left:3px solid #14b8a6">
    <pre style="margin:0;font-size:13px;color:#cbd5e1;white-space:pre-wrap;word-break:break-word;font-family:'Courier New',monospace;line-height:1.7">${escapeHtml(resultText)}</pre>
  </div>

  <div style="text-align:center;margin-bottom:32px">
    <a href="${siteUrl}/skills" style="display:inline-block;background:#14b8a6;color:#fff;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;text-decoration:none">Explore more skills →</a>
  </div>

  <p style="font-size:12px;color:#94a3b8;text-align:center">You requested this result on OurInc AI. Reply to this email any time.</p>
</div>
</body>
</html>`;
}

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function sendNewsletterIssue(issue, subscribers) {
  const t = await getTransporter();
  const from = process.env.SMTP_FROM || '"Ahmed Ragab · OurInc AI" <ahmed@ourinc.ai>';
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  let sent = 0;

  for (const sub of subscribers) {
    const unsubUrl = `${siteUrl}/api/newsletter/unsubscribe?email=${encodeURIComponent(sub.email)}`;
    const html = renderIssueHtml(issue, unsubUrl);
    try {
      const info = await t.sendMail({ from, to: sub.email, subject: issue.subject, html });
      if (!process.env.SMTP_HOST) {
        console.log(`📬  Preview [${sub.email}]: ${nodemailer.getTestMessageUrl(info)}`);
      }
      sent++;
    } catch (err) {
      console.error(`Failed to send to ${sub.email}:`, err.message);
    }
  }
  return sent;
}

export async function sendRunResult(email, skillSlug, resultText) {
  const t = await getTransporter();
  const from = process.env.SMTP_FROM || '"Ahmed Ragab · OurInc AI" <ahmed@ourinc.ai>';
  const html = renderRunResultHtml(skillSlug, resultText);
  const info = await t.sendMail({
    from,
    to: email,
    subject: `Your result for ${skillSlug} — OurInc AI`,
    html,
  });
  if (!process.env.SMTP_HOST) {
    console.log(`📬  Run result preview: ${nodemailer.getTestMessageUrl(info)}`);
  }
}

export async function sendConfirmEmail(email, name, token) {
  const t = await getTransporter();
  const from = process.env.SMTP_FROM || '"Ahmed Ragab · OurInc AI" <ahmed@ourinc.ai>';
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";
  const confirmUrl = `${siteUrl}/api/newsletter/confirm/${token}`;

  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:system-ui,sans-serif">
<div style="max-width:480px;margin:0 auto;padding:40px 24px">
  <p style="margin:0 0 8px;font-size:11px;color:#94a3b8;letter-spacing:.08em;text-transform:uppercase">OurInc AI Newsletter</p>
  <h2 style="margin:0 0 20px;font-size:22px;color:#0f172a">Confirm your subscription${name ? `, ${name}` : ""}</h2>
  <p style="margin:0 0 28px;font-size:15px;color:#334155;line-height:1.6">
    One click and you'll get one practical Claude workflow every Tuesday — built for MENA businesses, bilingual where it matters.
  </p>
  <a href="${confirmUrl}" style="display:inline-block;background:#14b8a6;color:#fff;font-size:15px;font-weight:600;padding:14px 32px;border-radius:8px;text-decoration:none">Yes, subscribe me</a>
  <p style="margin:24px 0 0;font-size:12px;color:#94a3b8">If you didn't request this, ignore this email.</p>
</div>
</body>
</html>`;

  const info = await t.sendMail({
    from,
    to: email,
    subject: "Confirm your OurInc AI newsletter subscription",
    html,
  });

  if (!process.env.SMTP_HOST) {
    console.log(`📬  Confirm email preview: ${nodemailer.getTestMessageUrl(info)}`);
  }
}
