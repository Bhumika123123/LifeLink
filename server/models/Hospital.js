import mongoose from "mongoose";

/** Hospital details captured by the hospital registration form. */
const hospitalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    hospitalName: { type: String, required: [true, "Hospital name is required"], trim: true },
    licenseNumber: { type: String, required: [true, "License number is required"], trim: true, unique: true },
    address: { type: String, required: [true, "Hospital address is required"], trim: true },
    city: { type: String, trim: true, default: "" },
    contact: {
      type: String,
      required: true,
      match: [/^[0-9]{10}$/, "Enter a valid 10-digit contact number"],
    },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

hospitalSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Hospital", hospitalSchema);
