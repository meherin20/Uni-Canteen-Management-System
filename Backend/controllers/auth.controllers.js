import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import genToken from "../utils/token.js";
import { sendOtpMail } from "../utils/mail.js";

export const signUp = async (req, res) => {
  try {
    const { fullName, email, password, mobileNumber, role } = req.body;

    // Validate required fields
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ message: "Full name is required." });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email is required." });
    }
    if (!password) {
      return res.status(400).json({ message: "Password is required." });
    }
    if (!mobileNumber || !mobileNumber.trim()) {
      return res.status(400).json({ message: "Mobile number is required." });
    }
    if (!role) {
      return res.status(400).json({ message: "Role is required." });
    }

    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedFullName = fullName.trim();
    const normalizedMobileNumber = mobileNumber.trim();

    // Use case-insensitive email lookup to handle existing users with mixed-case emails
    let user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (user) {
      return res.status(400).json({ message: "User already exists with this email." });
    }
    
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }
    
    if (normalizedMobileNumber.length < 11) {
      return res
        .status(400)
        .json({ message: "Mobile number must be at least 11 characters long" });
    }

    // Validate role
    const validRoles = ['user', 'owner', 'deliveryBoy'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role. Must be one of: user, owner, deliveryBoy" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    user = await User.create({
      fullName: normalizedFullName,
      email: normalizedEmail,
      password: hashedPassword,
      mobileNumber: normalizedMobileNumber,
      role,
    });

    // Verify user was created
    if (!user || !user._id) {
      return res.status(500).json({ message: "Failed to create user account. Please try again." });
    }

    console.log(`User created successfully: ${user.email} (${user.role})`);

    // Generate token and set cookie
    const token = await genToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days(ms)
      httpOnly: true,
    });
    
    // Return user data (without password)
    const userResponse = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      mobileNumber: user.mobileNumber,
      role: user.role,
      createdAt: user.createdAt
    };
    
    return res.status(201).json(userResponse);
  } catch (error) {
    console.error("Sign up error:", error);
    
    // Handle duplicate email error (MongoDB unique constraint)
    if (error.code === 11000 || error.message.includes('duplicate')) {
      return res.status(400).json({ message: "User already exists with this email." });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message).join(', ');
      return res.status(400).json({ message: `Validation error: ${validationErrors}` });
    }
    
    return res.status(500).json({ message: `Sign up failed: ${error.message || error}` });
  }
};

export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required." });
    }

    // Try exact match first (normalized email)
    let user = await User.findOne({ email: normalizedEmail });
    
    // If not found, try case-insensitive lookup for existing users with mixed-case emails
    if (!user) {
      // Escape special regex characters
      const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      user = await User.findOne({ 
        email: { $regex: new RegExp(`^${escapedEmail}$`, 'i') }
      });
    }
    
    if (!user) {
      console.log(`Login attempt failed - User not found for email: ${normalizedEmail}`);
      return res.status(400).json({ message: "User does not exist." });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password." });
    }
    const token = await genToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days(ms)
      httpOnly: true,
    });
    return res.status(200).json(user);
  } catch (error) {
    console.error("Sign in error:", error);
    return res.status(500).json(`Sign in failed: ${error.message || error}`);
  }
};

export const signOut = async (req, res) => {
  try {
    // Clear cookie with same options used when setting it
    res.clearCookie("token", {
      secure: false,
      sameSite: "strict",
      httpOnly: true,
    });
    return res.status(200).json("User signed out successfully");
  } catch (error) {
    return res.status(500).json(`Sign out failed: ${error}`);
  }
};

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    
    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required." });
    }

    // Use case-insensitive email lookup to handle existing users with mixed-case emails
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (!user) {
      return res.status(400).json({ message: "User does not exist." });
    }
    // generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetOtp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes from now
    user.isOtpVerified = false;
    await user.save();

    // send OTP via email
    await sendOtpMail(normalizedEmail, otp);

    return res.status(200).json({ message: "OTP sent to email." });
  } catch (error) {
    return res.status(500).json(`Send OTP failed: ${error}`);
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required." });
    }

    // Use case-insensitive email lookup to handle existing users with mixed-case emails
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (!user) {
      return res.status(400).json({ message: "User does not exist." });
    }
    if (user.resetOtp !== otp) {
      return res.status(400).json({ message: "Invalid OTP." });
    }
    if (user.otpExpires < new Date()) {
      return res.status(400).json({ message: "OTP has expired." });
    }

    user.resetOtp = undefined;
    user.otpExpires = undefined;
    user.isOtpVerified = true;
    await user.save();

    return res.status(200).json({ message: "OTP verified successfully." });
  } catch (error) {
    return res.status(500).json(`Verify OTP failed: ${error}`);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    
    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required." });
    }

    // Use case-insensitive email lookup to handle existing users with mixed-case emails
    const user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (!user) {
      return res.status(400).json({ message: "User does not exist." });
    }
    if (!user.isOtpVerified) {
      return res.status(400).json({ message: "OTP not verified." });
    }
    // if(newPassword.length < 6){
    //     return res.status(400).json({message:"Password must be at least 6 characters long"});
    // }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.isOtpVerified = false;
    await user.save();

    return res.status(200).json({ message: "Password reset successfully." });
  } catch (error) {
    return res.status(500).json(`Reset Password failed: ${error}`);
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { fullName, email, mobileNumber, role } = req.body;
    
    // Normalize email: trim whitespace and convert to lowercase
    const normalizedEmail = email ? email.trim().toLowerCase() : "";

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required." });
    }

    // Use case-insensitive email lookup to handle existing users with mixed-case emails
    let user = await User.findOne({ 
      email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });
    if (!user) {
      const placeholderPassword = await bcrypt.hash(
        Math.random().toString(36).slice(-10),
        10
      );
      user = await User.create({
        fullName,
        email: normalizedEmail,
        password: placeholderPassword,
        mobileNumber,
        role,
      });
    }
    const token = await genToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days(ms)
      httpOnly: true,
    });
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json(`Google Auth failed: ${error}`);
  }
};
