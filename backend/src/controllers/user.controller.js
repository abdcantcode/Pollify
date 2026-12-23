import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
});

const generateTokens = async (user) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body ?? {};

  if ([username, email, password].some((field) => !field?.trim())) {
    throw new ApiError(400, "All fields are required");
  }

  const existing = await User.findOne({
    $or: [
      { username: username.trim().toLowerCase() },
      { email: email.trim().toLowerCase() },
    ],
  });

  if (existing) {
    throw new ApiError(409, "Username or email already exists");
  }

  const user = await User.create({ username, email, password });
  const { password: _, refreshToken, ...safeUser } = user.toObject();

  return res.status(201).json(new ApiResponse(201, safeUser, "User registered"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body ?? {};

  if ((!email && !username) || !password) {
    throw new ApiError(400, "Email or username, and password, are required");
  }

  const user = await User.findOne(
    email
      ? { email: String(email).trim().toLowerCase() }
      : { username: String(username).trim().toLowerCase() }
  );

  if (!user || !(await user.isPasswordCorrect(String(password)))) {
    throw new ApiError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await generateTokens(user);
  const { password: _, refreshToken: __, ...safeUser } = user.toObject();

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions())
    .cookie("refreshToken", refreshToken, cookieOptions())
    .json(new ApiResponse(200, { user: safeUser, accessToken, refreshToken }, "Logged in"));
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $unset: { refreshToken: 1 } });

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions())
    .clearCookie("refreshToken", cookieOptions())
    .json(new ApiResponse(200, {}, "Logged out"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incoming = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incoming) {
    throw new ApiError(401, "Unauthorized request");
  }

  let decoded;
  try {
    decoded = jwt.verify(incoming, process.env.REFRESH_TOKEN_SECRET);
  } catch (error) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const user = await User.findById(decoded?._id);

  if (!user || incoming !== user.refreshToken) {
    throw new ApiError(401, "Refresh token is expired or used");
  }

  const { accessToken, refreshToken } = await generateTokens(user);

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions())
    .cookie("refreshToken", refreshToken, cookieOptions())
    .json(new ApiResponse(200, { accessToken, refreshToken }, "Access token refreshed"));
});

export { registerUser, loginUser, logoutUser, refreshAccessToken };
