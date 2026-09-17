const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ==========================================
// 1. REGISTER USER (Student, Staff, Admin)
// ==========================================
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
    if (!name || !username || !email || !password || !role) {
      return res.status(400).json({
        message: "Full name, username, Gmail address, password, and role are required.",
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

    // Check username uniqueness
    const existingUsername = await User.findOne({
      username: username.trim(),
    });
    if (existingUsername) {
      return res.status(400).json({
        message: "Username already exists. Please choose a different username.",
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

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in MongoDB
    const user = await User.create({
      name: name.trim(),
      username: username.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: role,
    });

    res.status(201).json({
      message: "Account created successfully.",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "Server error during registration.",
      error: error.message,
    });
  }
};


// ==========================================
// 2. LOGIN USER (Gmail or Username)
// ==========================================
const loginUser = async (req, res) => {
  try {
    const { email, username, identifier, password } = req.body;
    const input = (email || username || identifier || "").trim();

    // Check required fields
    if (!input || !password) {
      return res.status(400).json({
        message: "Gmail address or username and password are required.",
      });
    }

    // If input contains '@', strictly validate that it's a valid @gmail.com address
    if (input.includes("@")) {
      const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
      if (!gmailRegex.test(input.toLowerCase())) {
        return res.status(400).json({
          message: "Invalid Email",
        });
      }
    }

    // Find user by email or username
    const user = await User.findOne({
      $or: [
        { email: input.toLowerCase() },
        { username: input },
      ],
    });

    // User not found
    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials. Please check your username/email and password.",
      });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid credentials. Please check your username/email and password.",
      });
    }

    // Create signed JWT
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

    // Store JWT in secure HTTP-only cookie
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
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      message: "Server error during login.",
      error: error.message,
    });
  }
};


// ==========================================
// 3. GET AUTHENTICATED USER (/api/auth/me)
// ==========================================
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password").lean();
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.status(200).json({
      message: "Authenticated successfully.",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Auth me error:", error);
    res.status(500).json({ message: "Server error checking session." });
  }
};


// ==========================================
// 4. LOGOUT USER
// ==========================================
const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
  });

  res.status(200).json({
    message: "Logged out successfully.",
  });
};


// ==========================================
// 5. REAL PASSWORD RESET (/api/auth/reset-password)
// ==========================================
const resetPassword = async (req, res) => {
  try {
    const { identifier, email, newPassword, confirmPassword } = req.body;
    const input = (identifier || email || "").trim();

    if (!input) {
      return res.status(400).json({ message: "Gmail address or username is required." });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long." });
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    // Find user by Gmail or username
    const user = await User.findOne({
      $or: [
        { email: input.toLowerCase() },
        { username: input },
      ],
    });

    if (!user) {
      return res.status(404).json({ message: "No account found matching that Gmail or username." });
    }

    // Hash and update password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({
      message: "Password has been successfully reset. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Password reset error:", error);
    res.status(500).json({ message: "Server error resetting password." });
  }
};


// ==========================================
// 6. UPDATE PROFILE (Student Profile Edit)
// ==========================================
// Editable ONLY: Username, Password
// NOT editable: Full Name, Gmail, Role
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { username, currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // If updating username, check uniqueness
    if (username && username.trim() !== user.username) {
      const cleanUsername = username.trim();
      const existing = await User.findOne({ username: cleanUsername });
      if (existing && existing._id.toString() !== userId) {
        return res.status(400).json({ message: "Username is already taken." });
      }
      user.username = cleanUsername;
    }

    // If updating password, verify current password
    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters." });
      }
      if (!currentPassword) {
        return res.status(400).json({ message: "Current password is required to change password." });
      }
      const match = await bcrypt.compare(currentPassword, user.password);
      if (!match) {
        return res.status(400).json({ message: "Current password is incorrect." });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ message: "Server error updating profile." });
  }
};


// ==========================================
// 7. ADMIN USER MANAGEMENT (/api/auth/admin/users)
// ==========================================
const adminCreateUser = async (req, res) => {
  try {
    const { name, username, email, password, role } = req.body;

    if (!name || !username || !email || !password || !role) {
      return res.status(400).json({ message: "All user fields are required." });
    }

    if (!["student", "staff", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role specified." });
    }

    const cleanEmail = email.toLowerCase().trim();
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(cleanEmail)) {
      return res.status(400).json({ message: "Invalid Email (must end with @gmail.com)." });
    }

    const existing = await User.findOne({
      $or: [{ email: cleanEmail }, { username: username.trim() }],
    });
    if (existing) {
      return res.status(400).json({ message: "Username or Gmail address already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name: name.trim(),
      username: username.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role,
    });

    res.status(201).json({
      message: `New ${role} account created successfully.`,
      user: {
        id: newUser._id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Admin user create error:", error);
    res.status(500).json({ message: "Server error creating user." });
  }
};

const adminGetUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
    res.status(200).json({
      total: users.length,
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        username: u.username,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
      })),
    });
  } catch (error) {
    console.error("Admin get users error:", error);
    res.status(500).json({ message: "Server error fetching users." });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  resetPassword,
  updateProfile,
  adminCreateUser,
  adminGetUsers,
};