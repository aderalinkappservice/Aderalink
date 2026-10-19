const nodemailer = require("nodemailer");

const isPlaceholderPass = (pass) => {
  if (!pass) return true;
  const trimmed = String(pass).trim();
  return (
    trimmed === "" ||
    trimmed === "your_google_app_password_here" ||
    trimmed === "your_16_char_google_app_password" ||
    trimmed.toLowerCase().includes("password_here") ||
    trimmed.toLowerCase().includes("placeholder")
  );
};

/**
 * Creates and returns a Nodemailer transporter.
 * If credentials are missing or placeholder, falls back to a development console logger
 * so local development and testing never breaks.
 */
const getTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || isPlaceholderPass(pass)) {
    return null;
  }

  // Automatically remove spaces if user pasted a 16-char Google App Password like "abcd efgh ijkl mnop"
  const cleanedPass = String(pass).replace(/\s+/g, "");

  const service = process.env.EMAIL_SERVICE || "gmail";

  if (service.toLowerCase() === "gmail") {
    return nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true, // SSL on port 465 (works reliably on Render, avoids port 587 blocking)
      auth: {
        user: String(user).trim(),
        pass: cleanedPass,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
  }

  return nodemailer.createTransport({
    service,
    auth: {
      user: String(user).trim(),
      pass: cleanedPass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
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
    console.log("================================================================================");
    console.log("[DEV MODE - SIMULATED EMAIL - NOT SENT OVER THE INTERNET]");
    console.log(`Type: Email Verification OTP`);
    console.log(`Intended Recipient: ${toEmail}`);
    console.log(`>>> OTP CODE: ${otp} <<<`);
    console.log(`Notice: This code was printed here locally and NOT delivered to the receiver's inbox.`);
    console.log(`Reason: EMAIL_PASS in server/.env is still set to placeholder 'your_google_app_password_here'.`);
    console.log(`To deliver real emails: Put your 16-character Google App Password in server/.env`);
    console.log("================================================================================");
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

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Your Adera Verification Code: ${otp}`,
        text: `Your Adera verification code is: ${otp}. It will expire in 10 minutes.`,
        html: htmlContent,
      });

      console.log(`[SMTP SUCCESS] Verification OTP sent to ${toEmail} (ID: ${info.messageId})`);
      return { success: true, mode: "smtp_sent", messageId: info.messageId };
    } catch (err) {
      console.error(`[SMTP ERROR] Failed to send OTP to ${toEmail}:`, err.message);
      if (err.message && (err.message.includes("535") || err.message.includes("Username and Password not accepted"))) {
        console.error("[SMTP AUTH HINT] Google rejected email credentials. Ensure you are using a 16-character Google App Password (not your Gmail account password) in server/.env.");
      }
      throw err;
    }
  };

/**
 * Sends a welcome email to a newly registered user.
 * @param {string} toEmail - Recipient email
 * @param {string} userName - User's name
 */
const sendWelcomeEmail = async (toEmail, userName) => {
  const transporter = getTransporter();
  const displayName = userName ? String(userName).trim() : "there";
  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

  // If email credentials aren't configured yet, log in console for seamless dev testing
  if (!transporter) {
    console.log("================================================================================");
    console.log("[DEV MODE - SIMULATED EMAIL - NOT SENT OVER THE INTERNET]");
    console.log(`Type: Welcome Email`);
    console.log(`Intended Recipient: ${toEmail} (${displayName})`);
    console.log(`Notice: This email was printed here locally and NOT delivered to the receiver's inbox.`);
    console.log(`Reason: EMAIL_PASS in server/.env is still set to placeholder 'your_google_app_password_here'.`);
    console.log(`To deliver real emails: Put your 16-character Google App Password in server/.env`);
    console.log("================================================================================");
    return { success: true, mode: "dev_logged" };
  }

  const fromAddress = process.env.EMAIL_FROM || `"AderaLink" <${process.env.EMAIL_USER}>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f5ee; margin: 0; padding: 20px; }
        .card { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb; padding: 36px 28px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
        .header { text-align: center; margin-bottom: 24px; }
        .logo { font-size: 26px; font-weight: 700; color: #4A5D4E; margin: 0; }
        .title { font-size: 22px; font-weight: 700; color: #111827; margin: 16px 0 8px; }
        .greeting { font-size: 16px; color: #374151; font-weight: 600; margin: 0 0 16px; }
        .text { font-size: 14.5px; color: #4b5563; line-height: 1.6; margin: 0 0 24px; }
        .feature-box { background: #faf9f6; border: 1px solid #ede9e0; border-radius: 6px; padding: 18px 20px; margin: 0 0 28px; }
        .feature-item { font-size: 14px; color: #374151; margin-bottom: 12px; display: flex; align-items: flex-start; line-height: 1.5; }
        .feature-item:last-child { margin-bottom: 0; }
        .feature-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #4A5D4E; margin-right: 12px; margin-top: 7px; flex-shrink: 0; }
        .btn-wrapper { text-align: center; margin: 28px 0; }
        .cta-btn { display: inline-block; background-color: #4A5D4E; color: #ffffff !important; text-decoration: none; padding: 13px 28px; font-size: 14px; font-weight: 600; border-radius: 6px; box-shadow: 0 4px 10px rgba(74, 93, 78, 0.25); }
        .footer { border-top: 1px solid #f3f4f6; padding-top: 20px; font-size: 12px; color: #9ca3af; text-align: center; line-height: 1.5; }
        .footer a { color: #4A5D4E; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1 class="logo">AderaLink</h1>
          <h2 class="title">Welcome to AderaLink</h2>
        </div>
        <p class="greeting">Hello ${displayName},</p>
        <p class="text">We're thrilled to have you join our community. AderaLink makes finding and renting verified homes straightforward, transparent, and secure.</p>
        
        <div class="feature-box">
          <div class="feature-item">
            <span class="feature-dot"></span>
            <span><strong>Explore Verified Listings:</strong> High-resolution photos, exact pricing, and detailed amenities.</span>
          </div>
          <div class="feature-item">
            <span class="feature-dot"></span>
            <span><strong>Interactive Map:</strong> Pinpoint properties in your favorite neighborhoods with accurate GPS coordinates.</span>
          </div>
          <div class="feature-item">
            <span class="feature-dot"></span>
            <span><strong>Save Bookmarks:</strong> Keep track of your favorite homes and review them anytime.</span>
          </div>
        </div>

        <div class="btn-wrapper">
          <a href="${clientUrl}" class="cta-btn">Start Exploring Homes</a>
        </div>

        <p class="text" style="font-size: 13px; color: #6b7280; text-align: center; margin-bottom: 24px;">
          Need assistance or have feedback? Reach out to our support team anytime at <a href="mailto:aderalink.app.service@gmail.com" style="color: #4A5D4E;">aderalink.app.service@gmail.com</a>.
        </p>

        <div class="footer">
          &copy; ${new Date().getFullYear()} AderaLink Home Renting. All rights reserved.<br>
          Connecting renters with trusted landlords.
        </div>
      </div>
    </body>
    </html>
  `;

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Welcome to AderaLink, ${displayName}!`,
        text: `Hello ${displayName},\n\nWelcome to AderaLink! Your account is active. Start exploring verified home rentals at ${clientUrl}.\n\nNeed help? Email aderalink.app.service@gmail.com`,
        html: htmlContent,
      });

      console.log(`[SMTP SUCCESS] Welcome email sent to ${toEmail} (ID: ${info.messageId})`);
      return { success: true, mode: "smtp_sent", messageId: info.messageId };
    } catch (err) {
      console.error(`[SMTP ERROR] Failed to send welcome email to ${toEmail}:`, err.message);
      if (err.message && (err.message.includes("535") || err.message.includes("Username and Password not accepted"))) {
        console.error("[SMTP AUTH HINT] Google rejected email credentials. Ensure you are using a 16-character Google App Password (not your Gmail account password) in server/.env.");
      }
      throw err;
    }
  };

/**
 * Sends a farewell email confirming that the user's account has been permanently deleted.
 * @param {string} toEmail - Recipient email
 * @param {string} userName - User's name
 */
const sendFarewellEmail = async (toEmail, userName) => {
  const transporter = getTransporter();
  const displayName = userName ? String(userName).trim() : "there";
  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

  // If email credentials aren't configured yet, log in console for seamless dev testing
  if (!transporter) {
    console.log("================================================================================");
    console.log("[DEV MODE - SIMULATED EMAIL - NOT SENT OVER THE INTERNET]");
    console.log(`Type: Farewell / Account Deletion Email`);
    console.log(`Intended Recipient: ${toEmail} (${displayName})`);
    console.log(`Notice: This email was printed here locally and NOT delivered to the receiver's inbox.`);
    console.log(`Reason: EMAIL_PASS in server/.env is still set to placeholder 'your_google_app_password_here'.`);
    console.log(`To deliver real emails: Put your 16-character Google App Password in server/.env`);
    console.log("================================================================================");
    return { success: true, mode: "dev_logged" };
  }

  const fromAddress = process.env.EMAIL_FROM || `"AderaLink" <${process.env.EMAIL_USER}>`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f5ee; margin: 0; padding: 20px; }
        .card { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb; padding: 36px 28px; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
        .header { text-align: center; margin-bottom: 24px; }
        .logo { font-size: 26px; font-weight: 700; color: #4A5D4E; margin: 0; }
        .title { font-size: 22px; font-weight: 700; color: #111827; margin: 16px 0 8px; }
        .greeting { font-size: 16px; color: #374151; font-weight: 600; margin: 0 0 16px; }
        .text { font-size: 14.5px; color: #4b5563; line-height: 1.6; margin: 0 0 20px; }
        .info-box { background: #fef2f2; border: 1px solid #fee2e2; border-radius: 6px; padding: 16px 18px; margin: 0 0 24px; color: #991b1b; font-size: 13.5px; line-height: 1.5; }
        .footer { border-top: 1px solid #f3f4f6; padding-top: 20px; font-size: 12px; color: #9ca3af; text-align: center; line-height: 1.5; }
        .footer a { color: #4A5D4E; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1 class="logo">AderaLink</h1>
          <h2 class="title">We're Sorry to See You Go</h2>
        </div>
        <p class="greeting">Hello ${displayName},</p>
        <p class="text">This email confirms that your AderaLink account and all associated personal data, property listings, and saved bookmarks have been permanently deleted as requested.</p>

        <div class="info-box">
          <strong>Account Deletion Complete:</strong> Your personal profile, uploaded documents, reviews, and messaging history have been purged from our active systems.
        </div>

        <p class="text">
          Thank you for having been a part of AderaLink. We are always striving to improve our rental community. If you ever need to find or list verified homes in the future, you are always welcome to return and create a new account anytime at <a href="${clientUrl}" style="color: #4A5D4E; font-weight: 600;">${clientUrl}</a>.
        </p>

        <p class="text" style="font-size: 13px; color: #6b7280;">
          If you did not request this deletion or believe it was done in error, please contact our support team immediately at <a href="mailto:aderalink.app.service@gmail.com" style="color: #4A5D4E;">aderalink.app.service@gmail.com</a>.
        </p>

        <div class="footer">
          &copy; ${new Date().getFullYear()} AderaLink Home Renting. All rights reserved.<br>
          Connecting renters with trusted landlords.
        </div>
      </div>
    </body>
    </html>
  `;

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject: `Your AderaLink account has been deleted — We're sorry to see you go`,
        text: `Hello ${displayName},\n\nThis email confirms that your AderaLink account and associated data have been permanently deleted as requested.\n\nThank you for being part of our community. If you ever wish to return, you can create a new account at ${clientUrl}.\n\nIf you did not request this, please contact aderalink.app.service@gmail.com immediately.`,
        html: htmlContent,
      });

      console.log(`[SMTP SUCCESS] Farewell email sent to ${toEmail} (ID: ${info.messageId})`);
      return { success: true, mode: "smtp_sent", messageId: info.messageId };
    } catch (err) {
      console.error(`[SMTP ERROR] Failed to send farewell email to ${toEmail}:`, err.message);
      if (err.message && (err.message.includes("535") || err.message.includes("Username and Password not accepted"))) {
        console.error("[SMTP AUTH HINT] Google rejected email credentials. Ensure you are using a 16-character Google App Password (not your Gmail account password) in server/.env.");
      }
      throw err;
    }
  };

module.exports = { sendOtpEmail, sendWelcomeEmail, sendFarewellEmail };


