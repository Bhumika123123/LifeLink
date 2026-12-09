import mongoose from "mongoose";
import { BLOOD_GROUPS, DONATION_STATUSES } from "../utils/constants.js";

/**
 * A donor's offer to donate at a hospital (was localStorage "donorRequests").
 * Field names mirror the original "Generate Donation Request" form.
 */
const healthSchema = new mongoose.Schema(
  {
    weight: { type: Number, required: true, min: 1 },
    hemoglobin: { type: Number, required: true, min: 0.1 },
    bloodPressure: { type: String, required: true, match: [/^\d{2,3}\/\d{2,3}$/, "Enter blood pressure like 120/80"] },
    chronicDisease: { type: String, enum: ["Yes", "No"], required: true },
    medication: { type: String, enum: ["Yes", "No"], required: true },
    allergies: { type: String, default: "" },
    smoker: { type: String, enum: ["Yes", "No"], required: true },
  },
  { _id: false }
);

const donationRequestSchema = new mongoose.Schema(
  {
    donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Donor information
    donorName: { type: String, required: true, trim: true },
    donorAge: { type: Number, required: true, min: [18, "Donor must be at least 18 years old"], max: 100 },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    donorBloodGroup: { type: String, enum: BLOOD_GROUPS, required: true },
    donorContact: { type: String, required: true, match: [/^[0-9]{10}$/, "Contact number must contain exactly 10 digits"] },
    email: { type: String, required: true, lowercase: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, match: [/^[0-9]{6}$/, "Pincode must contain exactly 6 digits"] },

    // Donation information
    donationType: { type: String, required: true }, // "Blood" or an organ/tissue name
    donationCategory: { type: String, enum: ["Blood", "Organ/Tissue"], required: true },
    requirement: { type: String, default: "" },
    requiredBloodGroup: { type: String, default: "" },
    requiredUnits: { type: Number },
    preferredDonationDate: { type: Date },
    selectedOrgan: { type: String, default: "" },
    organCity: { type: String, default: "" },
    additionalInfo: { type: String, default: "" },

    // Target hospital
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", required: [true, "Please select a hospital"] },
    hospitalName: { type: String, required: true },

    healthInformation: { type: healthSchema, required: true },

    // Optional: the patient emergency this donation responds to
    emergencyRequest: { type: mongoose.Schema.Types.ObjectId, ref: "EmergencyRequest", default: null },

    status: { type: String, enum: DONATION_STATUSES, default: "Pending" },
    decidedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("DonationRequest", donationRequestSchema);
