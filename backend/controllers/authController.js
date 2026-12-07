import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import {
  registerSchema,
  loginSchema,
  formatZodErrors,
} from "../utils/validation.js";

const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
};

export const getCookieOptions = (req) => {
  const isHttpsDeployment =
    process.env.NODE_ENV === "production" ||
    process.env.RENDER === "true" ||
    req?.secure === true ||
    req?.headers?.["x-forwarded-proto"] === "https" ||
    (process.env.CLIENT_URL || "").startsWith("https://");

  return {
    httpOnly: true,
    secure: isHttpsDeployment,
    sameSite: isHttpsDeployment ? "none" : "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  };
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// REGISTER
export const register = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);

    if (!parsed.success) {
      const errors = formatZodErrors(parsed.error);
      const firstMessage = Object.values(errors)[0] || "Validation failed";
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: firstMessage,
        errors,
      });
    }

    const { name, email, password, role } = parsed.data;

    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
      return res.status(409).json({
        success: false,
        code: "EMAIL_EXISTS",
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = createToken(user._id);

    res.cookie("token", token, getCookieOptions(req));

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        code: "EMAIL_EXISTS",
        message: "Email is already registered",
      });
    }

    return next(error);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Valid email and password are required",
        errors: formatZodErrors(parsed.error),
      });
    }

    const { email, password } = parsed.data;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        code: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      });
    }

    const token = createToken(user._id);

    res.cookie("token", token, getCookieOptions(req));

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

// LOGOUT
export const logout = (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = getCookieOptions(req);
  res.clearCookie("token", clearOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};
