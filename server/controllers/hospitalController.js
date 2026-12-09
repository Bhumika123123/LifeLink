import Hospital from "../models/Hospital.js";
import User from "../models/User.js";
import EmergencyRequest from "../models/EmergencyRequest.js";
import DonationRequest from "../models/DonationRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * GET /api/hospitals - public list used by the hospital dropdowns
 * (replaces the hard-coded PGI / Fortis / Max list).
 */
export const listHospitals = asyncHandler(async (_req, res) => {
  const hospitals = await Hospital.find()
    .select("hospitalName address city contact")
    .sort({ hospitalName: 1 });
  res.json({ hospitals });
});

/** GET /api/hospitals/:id */
export const getHospital = asyncHandler(async (req, res) => {
  const hospital = await Hospital.findById(req.params.id).select("hospitalName address city contact email");
  if (!hospital) return res.status(404).json({ message: "Hospital not found" });
  res.json({ hospital });
});

/** GET /api/stats - live numbers for the home and login pages. */
export const publicStats = asyncHandler(async (_req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [donors, hospitals, activeEmergencies, todayEmergencies, livesHelped] = await Promise.all([
    User.countDocuments({ role: "donor" }),
    Hospital.countDocuments(),
    EmergencyRequest.countDocuments({ status: { $in: ["Pending", "Accepted"] } }),
    EmergencyRequest.countDocuments({ createdAt: { $gte: startOfDay } }),
    EmergencyRequest.countDocuments({ status: "Completed" }),
  ]);

  const donationsAccepted = await DonationRequest.countDocuments({ status: "Accepted" });

  res.json({ donors, hospitals, activeEmergencies, todayEmergencies, livesHelped: livesHelped + donationsAccepted });
});
