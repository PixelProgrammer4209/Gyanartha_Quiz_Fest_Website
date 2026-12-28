import nodemailer from "nodemailer";

// Create the email sender using SMTP credentials from .env
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465, // true for 465 (SSL), false for 587 (TLS)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationEmail({
  to,
  leaderName,
  teamName,
  regCode,
  whatsappLink,
  quizzes,
}) {
  // Don't crash if SMTP isn't configured during local testing
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(
      `[MAILER SKIPPED] Would send verification email to ${to} (${regCode}) | WhatsApp: ${whatsappLink}`
    );
    return { skipped: true };
  }

  const displayTeam = teamName || leaderName;
  const quizList = quizzes.map((q) => `- ${q.title} (Day ${q.quiz_day})`).join("\n");

  const textBody = `Hi ${leaderName},

Your payment for Gyanartha Quiz Fest 2027 has been verified!

Team: ${displayTeam}
Registration Code: ${regCode}

Registered Quizzes:
${quizList}

Join the official participants' WhatsApp group here:
${whatsappLink}

Please keep your registration code ready for check-in at the desk.

See you at GEC Thrissur!
Team Gyanartha`;

  await transporter.sendMail({
    from: `"Gyanartha Quiz Fest" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to,
    subject: `Payment Verified — ${regCode} | Gyanartha Quiz Fest 2027`,
    text: textBody,
  });

  return { skipped: false };
}
