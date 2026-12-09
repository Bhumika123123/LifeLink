import User from "../models/User.js";
import Hospital from "../models/Hospital.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Same rule the original hospital-register.js enforced.
function strongPasswordError(password = "") {
  if (password.length < 8) return "Password must contain at least 8 characters.";
  if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  if (!/[!@#$%^&*]/.test(password)) return "Password must contain at least one special character.";
  return null;
}

async function sendAuth(res, status, user) {
  const fresh = await User.findById(user._id).populate("hospital");
  res.status(status).json({ token: generateToken(fresh), user: fresh });
}

/**
 * POST /api/auth/register
 * Donor / patient sign-up (the "Create Account" side of the flip card).
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name?.trim()) throw new ApiError(400, "Please enter your name");
  if (!EMAIL_RE.test(email || "")) throw new ApiError(400, "Please enter a valid email address");
  if (!password || password.length < 6) throw new ApiError(400, "Password must contain at least 6 characters");
  if (!["donor", "patient"].includes(role)) {
    throw new ApiError(400, "Hospitals must use the hospital registration form");
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, "This email is already registered. Please login.");

  const user = await User.create({ name: name.trim(), email, password, role });
  await sendAuth(res, 201, user);
});

/**
 * POST /api/auth/register-hospital
 * Hospital registration (licence, address, contact + strong password).
 */
export const registerHospital = asyncHandler(async (req, res) => {
  const { hospitalName, licenseNumber, address, city, contact, email, password, terms } = req.body;

  const errors = {};
  if (!hospitalName?.trim()) errors.hospitalName = "Hospital name is required.";
  if (!licenseNumber?.trim()) errors.licenseNumber = "License number is required.";
  if (!address?.trim()) errors.address = "Hospital address is required.";
  if (!/^[0-9]{10}$/.test(contact || "")) errors.contact = "Enter a valid 10-digit contact number.";
  if (!EMAIL_RE.test(email || "")) errors.email = "Enter a valid email address.";
  const pwError = strongPasswordError(password);
  if (pwError) errors.password = pwError;
  if (!terms) errors.terms = "Please accept the Terms & Conditions.";

  if (Object.keys(errors).length) {
    return res.status(400).json({ message: Object.values(errors)[0], errors });
  }

  if (await User.findOne({ email: email.toLowerCase() })) {
    throw new ApiError(409, "This email is already registered. Please login.");
  }
  if (await Hospital.findOne({ licenseNumber: licenseNumber.trim() })) {
    throw new ApiError(409, "A hospital with this license number is already registered.");
  }

  const user = await User.create({
    name: hospitalName.trim(),
    email,
    password,
    role: "hospital",
    phone: contact,
    address,
    city: city || "",
  });

  try {
    const hospital = await Hospital.create({
      user: user._id,
      hospitalName,
      licenseNumber,
      address,
      city: city || "",
      contact,
      email,
    });
    user.hospital = hospital._id;
    await user.save();
  } catch (error) {
    await User.deleteOne({ _id: user._id }); // keep the database consistent
    throw error;
  }

  await sendAuth(res, 201, user);
});

/**
 * POST /api/auth/login
 * Checks the bcrypt hash and that the account matches the selected role tab.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) throw new ApiError(400, "Please enter email and password");
  if (!EMAIL_RE.test(email)) throw new ApiError(400, "Please enter a valid email address");

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) throw new ApiError(401, "Email is not registered. Please sign up first.");

  const ok = await user.matchPassword(password);
  if (!ok) throw new ApiError(401, "Incorrect password");

  if (role && role !== user.role) {
    throw new ApiError(403, `This account is registered as a ${user.role}. Please choose "${user.role}" to log in.`);
  }

  await sendAuth(res, 200, user);
});

/** GET /api/auth/me - restores the session when the React app reloads. */
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
