import fs from "fs";
import path from "path";
import User from "../models/User.js";
import Hospital from "../models/Hospital.js";
import { uploadDir } from "../middleware/upload.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// Only these fields may be changed from the profile form.
const PROFILE_FIELDS = [
  "name", "phone", "age", "gender", "bloodGroup", "address", "city", "state", "pincode",
  "emergencyContact", "emergencyRelation", "medicalCondition", "organRequirement", "isAvailable",
];

/** PUT /api/users/profile */
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  for (const field of PROFILE_FIELDS) {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  }
  if (user.phone && !/^[0-9]{10}$/.test(user.phone)) throw new ApiError(400, "Phone number must contain exactly 10 digits");
  if (user.pincode && !/^[0-9]{6}$/.test(user.pincode)) throw new ApiError(400, "Pincode must contain exactly 6 digits");
  if (req.body.age === "") user.age = undefined;

  await user.save();

  // Hospitals also keep their Hospital document in sync.
  if (user.role === "hospital" && user.hospital) {
    const { hospitalName, address, city, contact } = req.body;
    const update = {};
    if (hospitalName) { update.hospitalName = hospitalName; user.name = hospitalName; }
    if (address !== undefined) update.address = address;
    if (city !== undefined) update.city = city;
    if (contact) update.contact = contact;
    await Hospital.findByIdAndUpdate(user.hospital, update, { runValidators: true });
    await user.save();
  }

  const fresh = await User.findById(user._id).populate("hospital");
  res.json({ user: fresh, message: "Profile updated successfully" });
});

/** PUT /api/users/avatar - multipart/form-data with field "avatar" */
export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Please choose an image to upload");

  const user = await User.findById(req.user._id);

  // Remove the previous photo from disk.
  if (user.avatar?.startsWith("/uploads/")) {
    const oldPath = path.join(uploadDir, path.basename(user.avatar));
    fs.promises.unlink(oldPath).catch(() => {});
  }

  user.avatar = `/uploads/${req.file.filename}`;
  await user.save();

  const fresh = await User.findById(user._id).populate("hospital");
  res.json({ user: fresh, message: "Profile photo updated" });
});
