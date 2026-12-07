const User = require("../models/User");
const Property = require("../models/Property");
const Otp = require("../models/Otp");
const EmailQuota = require("../models/EmailQuota");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const { sendOtpEmail } = require("../config/mailer");

const googleClient = new OAuth2Client();

// Helper to validate email format
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").toLowerCase().trim());
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, avatar } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please provide name, email, and password" });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // Check if user exists
    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Role sanitization: only allow valid roles
    let validatedRole = ["tenant"];
    if (Array.isArray(role)) {
      const allowed = role.filter((r) => ["tenant", "landlord"].includes(r));
      if (allowed.length > 0) validatedRole = allowed;
    } else if (typeof role === "string" && ["tenant", "landlord"].includes(role)) {
      validatedRole = [role];
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: validatedRole,
      phone: phone ? String(phone).trim() : undefined,
      avatar: avatar || undefined,
    });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      location: user.location,
      bookmarks: (user.bookmarks || []).map((id) => id.toString()),
      token,
    });
  } catch (error) {
    console.error("Register user error:", error);
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // Check if user exists
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account has been suspended. Please contact support.",
      });
    }

    user.lastLogin = new Date();

    // Automatically promote to landlord if user has listed properties
    if (!user.role.includes("landlord")) {
      const hasListed = await Property.exists({ owner: user._id });
      if (hasListed) {
        user.role.push("landlord");
      }
    }

    await user.save();

    // Create JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      location: user.location,
      isActive: user.isActive !== false,
      lastLogin: user.lastLogin,
      bookmarks: (user.bookmarks || []).map((id) => id.toString()),
      token,
    });
  } catch (error) {
    console.error("Login user error:", error);
    res.status(500).json({ message: "Login failed. Please try again." });
  }
};


// @desc    Send 6-digit OTP to user's email for registration
// @route   POST /api/auth/send-otp
// @access  Public
const sendOtp = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ message: "Please provide a valid email address" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // Ensure the email is not already registered
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists. Please log in." });
    }

    // Enforce per-email cooldown (60s) and daily cap (5 emails per 24 hours)
    const MAX_DAILY_OTP_EMAILS = 5;
    const RESEND_COOLDOWN_MS = 60 * 1000;
    const DAY_MS = 24 * 60 * 60 * 1000;

    let quota = await EmailQuota.findOne({ email: normalizedEmail });
    const now = Date.now();

    if (quota) {
      const windowAge = now - new Date(quota.windowStart).getTime();
      if (windowAge >= DAY_MS) {
        // Reset expired 24-hour window if MongoDB TTL hasn't swept it yet
        quota.count = 0;
        quota.windowStart = new Date(now);
      } else {
        if (quota.count >= MAX_DAILY_OTP_EMAILS) {
          return res.status(429).json({
            message: `Daily verification email limit reached (${MAX_DAILY_OTP_EMAILS} per 24 hours). Please try again tomorrow.`,
          });
        }
        const elapsedSinceLast = now - new Date(quota.lastSentAt).getTime();
        if (elapsedSinceLast < RESEND_COOLDOWN_MS) {
          const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsedSinceLast) / 1000);
          return res.status(429).json({
            message: `Please wait ${waitSeconds} seconds before requesting another verification code.`,
          });
        }
      }
    }

    // Generate random 6-digit numeric OTP
    const rawOtp = String(Math.floor(100000 + Math.random() * 900000));

    // Hash the OTP before storing for database security
    const salt = await bcrypt.genSalt(10);
    const hashedOtp = await bcrypt.hash(rawOtp, salt);

    // Delete any existing OTP for this email
    await Otp.deleteMany({ email: normalizedEmail });

    // Store new OTP (automatically expires in 10 mins via MongoDB TTL index)
    await Otp.create({
      email: normalizedEmail,
      otp: hashedOtp,
      attempts: 0,
    });

    // Send email via nodemailer (or logs to console in dev mode)
    await sendOtpEmail(normalizedEmail, rawOtp);

    // Record successful send against the 24-hour email quota
    if (quota) {
      quota.count += 1;
      quota.lastSentAt = new Date(now);
      await quota.save();
    } else {
      await EmailQuota.create({
        email: normalizedEmail,
        count: 1,
        lastSentAt: new Date(now),
        windowStart: new Date(now),
      });
    }

    const remainingToday = Math.max(0, MAX_DAILY_OTP_EMAILS - (quota ? quota.count : 1));

    res.status(200).json({
      success: true,
      message: `A 6-digit verification code has been sent to ${normalizedEmail}`,
      remainingToday,
    });
  } catch (error) {
    console.error("Error in sendOtp:", error);
    res.status(500).json({ message: "Failed to send verification code. Please try again." });
  }
};

// @desc    Verify OTP and register new user
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtpAndRegister = async (req, res) => {
  try {
    const { name, email, password, role, phone, avatar, otp } = req.body || {};

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and verification code are required" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const cleanOtp = String(otp).trim();

    if (cleanOtp.length !== 6) {
      return res.status(400).json({ message: "Verification code must be 6 digits" });
    }

    if (!name || !password) {
      return res.status(400).json({ message: "Please provide name and password" });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Double-check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    // Find active OTP record
    const otpDoc = await Otp.findOne({ email: normalizedEmail });

    if (!otpDoc) {
      return res.status(400).json({
        message: "Verification code has expired or was not requested. Please request a new code.",
      });
    }

    // Brute-force protection: block after 5 failed attempts
    if (otpDoc.attempts >= 5) {
      await Otp.deleteMany({ email: normalizedEmail });
      return res.status(400).json({
        message: "Too many failed attempts. For your security, this code was invalidated. Please request a new one.",
      });
    }

    // Verify OTP match
    const isOtpValid = await bcrypt.compare(cleanOtp, otpDoc.otp);

    if (!isOtpValid) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      const remaining = 5 - otpDoc.attempts;
      return res.status(400).json({
        message: `Incorrect verification code. ${remaining > 0 ? `${remaining} attempts remaining.` : "Please request a new code."}`,
      });
    }

    // OTP is valid! Delete it so it cannot be reused
    await Otp.deleteMany({ email: normalizedEmail });

    // Sanitize role
    let validatedRole = ["tenant"];
    if (Array.isArray(role)) {
      const allowed = role.filter((r) => ["tenant", "landlord"].includes(r));
      if (allowed.length > 0) validatedRole = allowed;
    } else if (typeof role === "string" && ["tenant", "landlord"].includes(role)) {
      validatedRole = [role];
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user with isEmailVerified = true
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: validatedRole,
      phone: phone ? String(phone).trim() : undefined,
      avatar: avatar || undefined,
      isEmailVerified: true,
      lastLogin: new Date(),
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      location: user.location,
      isEmailVerified: true,
      bookmarks: (user.bookmarks || []).map((id) => id.toString()),
      token,
    });
  } catch (error) {
    console.error("Error in verifyOtpAndRegister:", error);
    res.status(500).json({ message: "Failed to complete registration. Please try again." });
  }
};

// @desc    Authenticate user with Google OAuth credential token
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body || {};

    if (!credential) {
      return res.status(400).json({ message: "Google credential is required" });
    }

    const clientId =
      process.env.GOOGLE_CLIENT_ID ||
      process.env.REACT_APP_GOOGLE_CLIENT_ID ||
      "663321467561-cr1js171ab40oak0fr56o2snt0bvsjni.apps.googleusercontent.com";

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId || undefined,
      });
      payload = ticket.getPayload();
    } catch (verifyErr) {
      console.error("Google token verification error:", verifyErr);
      return res.status(401).json({ message: "Invalid or expired Google token" });
    }

    const { email, name, picture } = payload || {};

    if (!email) {
      return res.status(400).json({ message: "Unable to retrieve email from Google" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    // Check if user already exists
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      if (user.isActive === false) {
        return res.status(403).json({
          message: "Your account has been suspended. Please contact support.",
        });
      }

      // Ensure verified and update avatar if missing
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
      }
      if (!user.avatar && picture) {
        user.avatar = picture;
      }
      user.lastLogin = new Date();
      // Automatically promote to landlord if user has listed properties
      if (!user.role.includes("landlord")) {
        const hasListed = await Property.exists({ owner: user._id });
        if (hasListed) {
          user.role.push("landlord");
        }
      }
      await user.save();
    } else {
      // New user registering with Google: requires Terms acceptance
      const { agreedToTerms } = req.body || {};
      if (agreedToTerms !== true && agreedToTerms !== "true") {
        return res.status(200).json({
          requiresTerms: true,
          name: name || normalizedEmail.split("@")[0],
          email: normalizedEmail,
          picture,
          message: "Please agree to the Terms of Service to complete registration.",
        });
      }

      const crypto = require("crypto");
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(randomPassword, salt);

      user = await User.create({
        name: name || normalizedEmail.split("@")[0],
        email: normalizedEmail,
        password: hashedPassword,
        avatar: picture || undefined,
        role: ["tenant"],
        isEmailVerified: true,
        lastLogin: new Date(),
      });
    }

    // Sign JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      location: user.location,
      isEmailVerified: true,
      bookmarks: (user.bookmarks || []).map((id) => id.toString()),
      token,
      isGoogle: true,
    });
  } catch (error) {
    console.error("Error in googleLogin:", error);
    res.status(500).json({ message: "Failed to log in with Google. Please try again." });
  }
};

module.exports = {
  registerUser,
  loginUser,
  sendOtp,
  verifyOtpAndRegister,
  googleLogin,
};
