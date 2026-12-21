// Email service using Nodemailer
// Sends registration confirmations and WhatsApp link emails

const nodemailer = require("nodemailer");

// Create transporter (configured via environment variables)
const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587");
  const auth = {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  };

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth,
  });
};

// Send registration confirmation email
const sendRegistrationConfirmation = async (registration) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Gyanartha Quiz Fest" <no-reply@gyanartha.in>`,
    to: registration.email,
    subject: "Registration Confirmation - Gyanartha Quiz Fest 2027",
    html: `
      <h2>Thank you for registering!</h2>
      <p>Hello ${registration.teamName},</p>
      <p>Your team has been successfully registered for the quiz.</p>
      <p>Quiz ID: ${registration.quizId}</p>
      <p>Status: ${registration.status}</p>
      <p>Best of luck!</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

// Send WhatsApp group link email
const sendWhatsAppLink = async (team) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Gyanartha Quiz Fest" <no-reply@gyanartha.in>`,
    to: team.organizerEmail,
    subject: "Your Quiz Team WhatsApp Group - Gyanartha Quiz Fest 2027",
    html: `
      <h2>WhatsApp Group Link</h2>
      <p>Hello ${team.organizerName},</p>
      <p>Your team's WhatsApp group link is ready:</p>
      <a href="${process.env.WHATSAPP_LINK}" className="text-blue-600 underline">
        Join WhatsApp Group
      </a>
      <p>Share this link with your team members.</p>
      <p>If the link doesn't work, contact the organizers.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendRegistrationConfirmation,
  sendWhatsAppLink,
};