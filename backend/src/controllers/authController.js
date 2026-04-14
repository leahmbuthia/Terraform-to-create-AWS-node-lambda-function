const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const connectDB = require("../config/db");
const { getSecret } = require("../config/aws");
const { sendWelcomeEmail } = require("../services/emailService");
const crypto = require("crypto");

let cachedJwtSecret = null;

// Helper: Generate readable temp password
function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#';
  return Array.from(
    { length: 12 },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('');
}

exports.signup = async (req, res) => {
  try {
    await connectDB();

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "User already exists" });

    const hash = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({ email, passwordHash: hash, welcomeEmailSent: false });

    // Send welcome email
    try {
      await sendWelcomeEmail(email);
      await User.updateOne({ _id: user._id }, { welcomeEmailSent: true });
    } catch (emailErr) {
      console.error('Welcome email failed:', emailErr.message);
      // Continue anyway - email can be retried later
    }

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.login = async (req, res) => {
  try {
    await connectDB();

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    // Check if temp password exists and is NOT expired (15 minutes)
    let usedTempPassword = false;
    if (user.resetPassword && user.resetRequestedAt) {
      const ageMinutes = (Date.now() - new Date(user.resetRequestedAt)) / 1000 / 60;
      if (ageMinutes <= 15) {
        const tempValid = await bcrypt.compare(password, user.resetPassword);
        if (tempValid) {
          usedTempPassword = true;
          console.log(`✅ Login with temp password for ${email}`);
        }
      }
    }

    // If temp password didn't work, try normal password
    if (!usedTempPassword) {
      const normalValid = await bcrypt.compare(password, user.passwordHash);
      if (!normalValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      console.log(`✅ Login with normal password for ${email}`);
    }

    // Clear temp password after it's used
    // if (usedTempPassword) {
    //   await User.updateOne(
    //     { email },
    //     { resetPassword: null, resetRequestedAt: null }
    //   );
    // }

    if (!cachedJwtSecret) {
      cachedJwtSecret = await getSecret(process.env.JWT_SECRET_NAME);
    }

    const token = jwt.sign({ email }, cachedJwtSecret, { expiresIn: '1h' });

    const response = {
      message: "Login successful",
      token
    };

    if (usedTempPassword) {
      response.warning = "You logged in with a temporary password. Please change it in your account settings.";
    }

    res.json(response);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    await connectDB();

    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email });

    // Always return same message — never reveal if email exists
    if (!user) {
      console.log(`Reset requested for unknown email: ${email}`);
      return res.status(200).json({
        message: "If that email exists, a temporary password has been sent"
      });
    }

    // Generate temporary password
    const tempPassword = generateTempPassword();
    const hashedTemp = await bcrypt.hash(tempPassword, 10);

    await User.updateOne(
      { email },
      { resetPassword: hashedTemp, resetRequestedAt: new Date() }
    );

    // Log temp password (in development, user sees this in console)
    console.log(`📧 Temporary password for ${email}: ${tempPassword}`);

    return res.status(200).json({
      message: "If that email exists, a temporary password has been sent",
      // In development: show temp password to user for testing
      ...(process.env.NODE_ENV === "development" && { tempPassword })
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.changePassword = async (req, res) => {
  try {
    await connectDB();

    // The email comes from the JWT token (via middleware or client)
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
      return res.status(400).json({ message: "Email, old password, and new password required" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Check if old password is correct (could be temp or regular password)
    let passwordValid = false;

    // Check temp password first
    if (user.resetPassword && user.resetRequestedAt) {
      const ageMinutes = (Date.now() - new Date(user.resetRequestedAt)) / 1000 / 60;
      if (ageMinutes <= 15) {
        passwordValid = await bcrypt.compare(oldPassword, user.resetPassword);
      }
    }

    // If temp password didn't work, check regular password
    if (!passwordValid) {
      passwordValid = await bcrypt.compare(oldPassword, user.passwordHash);
    }

    if (!passwordValid) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    // Hash and save new password
    const newHash = await bcrypt.hash(newPassword, 10);
    await User.updateOne(
        { email },
        {
        passwordHash: newHash,
        resetPassword: null,
        resetRequestedAt: null
        }
    );

    console.log(`✅ Password changed for ${email}`);

    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    await connectDB();

    const { token, newPassword } = req.body;

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetToken = null;
    user.resetTokenExpiry = null;

    await user.save();

    res.json({ message: "Password reset successful" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};