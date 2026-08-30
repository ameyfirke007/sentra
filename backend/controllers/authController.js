const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ==========================
// REGISTER USER (Gmail Only)
// ==========================
const registerUser = async (req, res) => {
  try {
    const {
      name,
      username,
      email,
      password,
      role,
    } = req.body;

    // Check required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Name, Gmail address, password, and role are required.",
      });
    }

    // Check role
    if (!["student", "staff", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role. Role must be student, staff, or admin.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Validate Gmail format strictly (@gmail.com only)
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    if (!gmailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters.",
      });
    }

    // Check email uniqueness
    const existingEmail = await User.findOne({
      email: cleanEmail,
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "This Gmail address is already registered.",
      });
    }

    // Determine clean username
    const userHandle = username ? username.trim() : cleanEmail.split("@")[0];

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      username: userHandle,
      email: cleanEmail,
      password: hashedPassword,
      role: role,
    });

    // Create JWT
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET || "sentra_default_jwt_secret_key_2026",
      {
        expiresIn: "7d",
      }
    );

    // Store JWT in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      message: "Account created successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      message: "Server error during registration.",
    });
  }
};


// ==========================
// LOGIN USER (Strict Gmail Only)
// ==========================
const loginUser = async (req, res) => {
  try {
    const { email, identifier, password } = req.body;
    const inputEmail = (email || identifier || "").toLowerCase().trim();

    // Check required fields
    if (!inputEmail || !password) {
      return res.status(400).json({
        message: "Gmail address and password are required.",
      });
    }

    // Validate Gmail format strictly (@gmail.com only)
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(inputEmail)) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    // Find user strictly by Gmail address
    const user = await User.findOne({
      email: inputEmail,
    });

    // User not found
    if (!user) {
      return res.status(401).json({
        message: "Invalid Gmail address or password.",
      });
    }

    // Check password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid Gmail address or password.",
      });
    }

    // Create JWT
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET || "sentra_default_jwt_secret_key_2026",
      {
        expiresIn: "7d",
      }
    );

    // Store JWT in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Server error during login.",
    });
  }
};


// ==========================
// LOGOUT USER
// ==========================
const logoutUser = (req, res) => {
  res.clearCookie("token");

  res.status(200).json({
    message: "Logged out successfully.",
  });
};


module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};