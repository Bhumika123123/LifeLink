import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * protect - verifies the "Authorization: Bearer <token>" header sent by Axios,
 * then attaches the logged-in user to req.user.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;

  if (!token) throw new ApiError(401, "Not authorized - please log in");

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Session expired - please log in again");
  }

  const user = await User.findById(decoded.id).populate("hospital");
  if (!user) throw new ApiError(401, "Account no longer exists");

  req.user = user;
  next();
});

/**
 * authorize("hospital") - role-based access control used after protect.
 * Mirrors the ProtectedRoute `roles` prop on the React side.
 */
export const authorize = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, `Access denied for role "${req.user.role}"`));
  }
  next();
};

/** Hospital routes need the linked Hospital document (otherwise queries could match every request). */
export const requireHospital = (req, _res, next) => {
  if (!req.user.hospital?._id) return next(new ApiError(403, "Hospital profile not found for this account"));
  next();
};
