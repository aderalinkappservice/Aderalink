const nodemailer = require("nodemailer");

/**
 * Creates and returns a Nodemailer transporter.
 * If credentials are missing, falls back to a development console logger
 * so local development and testing never breaks for beginners.
 */
const getTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || "gmail",
    auth: {
      user,
      pass,
    },
  });
};

/**
 * Sends a 6-digit verification OTP email to the recipient.
 * @param {string} toEmail - Recipient email address
 * @param {string} otp - Plain 6-digit OTP
 */
const sendOtpEmail = async (toEmail, otp) => {
  const transporter = getTransporter();

  // If email credentials aren't configured yet, log in console for seamless dev testing
  if (!transporter) {
    console.log("=================================================");
    console.log(`[DEV MODE - NO SMTP CONFIGURED]`);
    console.log(`Verification OTP for: ${toEmail}`);
    console.log(`>>> OTP CODE: ${otp} <<<`);
    console.log(`(Configure EMAIL_USER and EMAIL_PASS in server/.env to send real emails)`);
    console.log("=================================================");
    return { success: true, mode: "dev_logged" };
  }

  const fromAddress = process.env.EMAIL_FROM || `"Adera Home Renting" <${process.env.EMAIL_USER}>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f5ee; margin: 0; padding: 20px; }
        .card { max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb; padding: 32px 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        .header { text-align: center; margin-bottom: 24px; }
        .logo { font-size: 24px; font-weight: 700; color: #4A5D4E; margin: 0; }
        .title { font-size: 20px; font-weight: 600; color: #111827; margin: 16px 0 8px; }
        .text { font-size: 14px; color: #4b5563; line-height: 1.6; margin: 0 0 20px; }
        .otp-box { background: #f0ede6; border-radius: 6px; padding: 16px; text-align: center; margin: 24px 0; letter-spacing: 6px; font-size: 32px; font-weight: 700; color: #2C352E; font-family: monospace; }
        .expiry { font-size: 13px; color: #6b7280; text-align: center; margin: 0 0 24px; }
        .footer { border-top: 1px solid #f3f4f6; padding-top: 16px; font-size: 12px; color: #9ca3af; text-align: center; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1 class="logo">Adera</h1>
          <h2 class="title">Verify Your Email Address</h2>
        </div>
        <p class="text">Thank you for registering with Adera Home Renting. Please use the verification code below to complete your registration:</p>
        <div class="otp-box">${otp}</div>
        <p class="expiry">This code will expire in <strong>10 minutes</strong>. If you did not request this, please disregard this email.</p>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Adera Home Renting. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to: toEmail,
    subject: `Your Adera Verification Code: ${otp}`,
    text: `Your Adera verification code is: ${otp}. It will expire in 10 minutes.`,
    html: htmlContent,
  });

  return { success: true, mode: "smtp_sent" };
};

module.exports = { sendOtpEmail };

