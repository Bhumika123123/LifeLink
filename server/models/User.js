import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES, BLOOD_GROUPS } from "../utils/constants.js";

/**
 * One collection for every account (donor, patient, hospital).
 * Role-specific hospital details live in the Hospital collection and point back here.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },
    // select:false -> the hash is never returned by queries unless explicitly requested
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ROLES, required: true, default: "donor" },

    // Profile fields (shared by donors and patients)
    phone: { type: String, trim: true, default: "" },
    age: { type: Number, min: 0, max: 120 },
    gender: { type: String, enum: ["", "Male", "Female", "Other"], default: "" },
    bloodGroup: { type: String, enum: ["", ...BLOOD_GROUPS], default: "" },
    address: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    pincode: { type: String, trim: true, default: "" },
    avatar: { type: String, default: "" }, // path of the uploaded profile photo, e.g. /uploads/avatar-123.jpg

    // Patient-only extras (shown on the patient profile page)
    emergencyContact: { type: String, trim: true, default: "" },
    emergencyRelation: { type: String, trim: true, default: "" },
    medicalCondition: { type: String, trim: true, default: "" },
    organRequirement: { type: String, trim: true, default: "" },

    // Donor-only extra
    isAvailable: { type: Boolean, default: true },

    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital" },
  },
  { timestamps: true }
);

// Hash the password with bcrypt whenever it is created or changed.
userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function matchPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

// Never leak the hash in JSON responses.
userSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("User", userSchema);
