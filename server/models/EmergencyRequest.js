import mongoose from "mongoose";
import { BLOOD_GROUPS, ORGANS, PRIORITIES, EMERGENCY_STATUSES } from "../utils/constants.js";

/**
 * A patient's emergency blood / organ request (was localStorage "lifeLinkRequests").
 * Donors are matched to these requests and can accept them; hospitals complete them.
 */
const emergencyRequestSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    patientName: { type: String, required: true },

    type: { type: String, enum: ["blood", "organ"], required: true },

    // Blood request fields
    bloodGroup: {
      type: String,
      enum: [...BLOOD_GROUPS, null],
      default: null,
      required: [function needsGroup() { return this.type === "blood"; }, "Blood group is required"],
    },
    units: {
      type: Number,
      min: [1, "At least 1 unit is required"],
      required: [function needsUnits() { return this.type === "blood"; }, "Required units are needed"],
    },

    // Organ request fields
    organ: {
      type: String,
      enum: [...ORGANS, null],
      default: null,
      required: [function needsOrgan() { return this.type === "organ"; }, "Organ is required"],
    },
    medicalRequirement: { type: String, trim: true, default: "" },

    // Where the patient needs help. `hospital` links to a registered hospital when one matches.
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: "Hospital", default: null },
    hospitalName: { type: String, required: [true, "Hospital is required"], trim: true },
    location: { type: String, required: [true, "Location is required"], trim: true },
    priority: { type: String, enum: PRIORITIES, required: [true, "Priority is required"] },
    contact: { type: String, required: [true, "Contact number is required"], trim: true },
    description: { type: String, trim: true, default: "" },

    status: { type: String, enum: EMERGENCY_STATUSES, default: "Pending" },
    acceptedDonor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    acceptedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

emergencyRequestSchema.index({ status: 1, type: 1, bloodGroup: 1 });

export default mongoose.model("EmergencyRequest", emergencyRequestSchema);
