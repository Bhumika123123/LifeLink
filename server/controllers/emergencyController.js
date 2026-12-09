import EmergencyRequest from "../models/EmergencyRequest.js";
import Hospital from "../models/Hospital.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import notify from "../utils/notify.js";
import { COMPATIBLE_DONORS, recipientsFor, PRIORITIES } from "../utils/constants.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PRIORITY_RANK = Object.fromEntries(PRIORITIES.map((p, i) => [p, i])); // Normal 0 ... Critical 2

const DONOR_FIELDS = "name email phone bloodGroup city avatar";
const PATIENT_FIELDS = "name email phone city avatar";

const describe = (r) => (r.type === "blood" ? `${r.bloodGroup} blood (${r.units} unit${r.units > 1 ? "s" : ""})` : r.organ);

/** Sort Critical first, then newest. */
function byUrgency(a, b) {
  const diff = (PRIORITY_RANK[b.priority] ?? 0) - (PRIORITY_RANK[a.priority] ?? 0);
  return diff !== 0 ? diff : new Date(b.createdAt) - new Date(a.createdAt);
}

/**
 * POST /api/emergencies (patient)
 * Creates the request, links it to a registered hospital when the name matches,
 * and notifies the hospital plus every compatible, available donor (donor matching).
 */
export const createEmergency = asyncHandler(async (req, res) => {
  const { type, bloodGroup, units, organ, medicalRequirement, hospitalId, hospitalName, location, priority, contact, description } = req.body;

  if (!["blood", "organ"].includes(type)) throw new ApiError(400, "Please select Blood or Organ donation");
  if (contact && !/^[0-9]{10}$/.test(contact)) throw new ApiError(400, "Contact number must contain exactly 10 digits");

  // Resolve the hospital: explicit id from the dropdown, or a case-insensitive name match.
  let hospital = null;
  if (hospitalId) hospital = await Hospital.findById(hospitalId);
  if (!hospital && hospitalName?.trim()) {
    hospital = await Hospital.findOne({ hospitalName: new RegExp(`^${escapeRegex(hospitalName.trim())}$`, "i") });
  }

  const request = await EmergencyRequest.create({
    patient: req.user._id,
    patientName: req.user.name,
    type,
    bloodGroup: type === "blood" ? bloodGroup : null,
    units: type === "blood" ? Number(units) : undefined,
    organ: type === "organ" ? organ : null,
    medicalRequirement: type === "organ" ? medicalRequirement : "",
    hospital: hospital?._id || null,
    hospitalName: hospital?.hospitalName || hospitalName,
    location,
    priority,
    contact,
    description,
  });

  // --- Donor matching -------------------------------------------------------
  const donorQuery = { role: "donor", isAvailable: true };
  if (type === "blood") donorQuery.bloodGroup = { $in: COMPATIBLE_DONORS[bloodGroup] };
  const donors = await User.find(donorQuery).select("_id").limit(500);

  const what = describe(request);
  await notify(donors.map((d) => d._id), {
    title: `${priority === "Critical" ? "🚨 Critical" : "New"} emergency: ${what}`,
    message: `${request.patientName} needs ${what} at ${request.hospitalName}, ${location}.`,
    type: "emergency",
    link: `/donor/emergencies/${request._id}`,
  });

  if (hospital) {
    await notify(hospital.user, {
      title: "New patient emergency at your hospital",
      message: `${request.patientName} raised a ${priority.toLowerCase()} priority request for ${what}.`,
      type: "emergency",
      link: `/hospital/emergencies`,
    });
  }

  res.status(201).json({ request, matchedDonors: donors.length });
});

/** GET /api/emergencies/mine?status=Pending (patient) */
export const getMyEmergencies = asyncHandler(async (req, res) => {
  const filter = { patient: req.user._id };
  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;

  const requests = await EmergencyRequest.find(filter)
    .populate("acceptedDonor", DONOR_FIELDS)
    .sort({ createdAt: -1 });
  res.json({ requests });
});

/**
 * GET /api/emergencies/matches (donor)
 * Pending requests this donor can help with: compatible blood groups + all organ requests.
 */
export const getMatches = asyncHandler(async (req, res) => {
  const donor = req.user;
  const or = [{ type: "organ" }];
  if (donor.bloodGroup) or.push({ type: "blood", bloodGroup: { $in: recipientsFor(donor.bloodGroup) } });
  else or.push({ type: "blood" }); // no blood group yet -> show everything, client nudges profile update

  const filter = { status: "Pending", patient: { $ne: donor._id }, $or: or };
  if (req.query.type && req.query.type !== "all") filter.type = req.query.type;

  const docs = await EmergencyRequest.find(filter).populate("hospital", "hospitalName city address contact").limit(100);
  const city = (donor.city || "").toLowerCase();

  const requests = docs
    .map((d) => ({ ...d.toObject(), sameCity: Boolean(city) && d.location.toLowerCase().includes(city) }))
    .sort((a, b) => (b.sameCity - a.sameCity) || byUrgency(a, b));

  res.json({ requests, donorBloodGroup: donor.bloodGroup || null });
});

/** GET /api/emergencies/accepted (donor) - requests this donor has accepted. */
export const getAcceptedByMe = asyncHandler(async (req, res) => {
  const requests = await EmergencyRequest.find({ acceptedDonor: req.user._id })
    .populate("patient", PATIENT_FIELDS)
    .populate("hospital", "hospitalName city address contact")
    .sort({ updatedAt: -1 });
  res.json({ requests });
});

/** GET /api/emergencies/hospital (hospital) - patient emergencies directed at this hospital. */
export const getHospitalEmergencies = asyncHandler(async (req, res) => {
  const filter = { hospital: req.user.hospital?._id };
  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;

  const requests = await EmergencyRequest.find(filter)
    .populate("patient", PATIENT_FIELDS)
    .populate("acceptedDonor", DONOR_FIELDS)
    .sort({ createdAt: -1 });
  res.json({ requests: requests.sort(byUrgency) });
});

/** Can this user see the given request? */
function canView(user, r) {
  const id = String(user._id);
  if (user.role === "patient") return String(r.patient._id || r.patient) === id;
  if (user.role === "donor") return r.status === "Pending" || String(r.acceptedDonor?._id || r.acceptedDonor) === id;
  if (user.role === "hospital") return r.hospital && String(r.hospital._id || r.hospital) === String(user.hospital?._id);
  return false;
}

/** GET /api/emergencies/:id - details page (route parameter on the client). */
export const getEmergency = asyncHandler(async (req, res) => {
  const request = await EmergencyRequest.findById(req.params.id)
    .populate("patient", PATIENT_FIELDS)
    .populate("acceptedDonor", DONOR_FIELDS)
    .populate("hospital", "hospitalName city address contact email");

  if (!request) throw new ApiError(404, "Request not found");
  if (!canView(req.user, request)) throw new ApiError(403, "You don't have access to this request");

  res.json({ request });
});

/**
 * PATCH /api/emergencies/:id/accept (donor)
 * Atomic update so two donors can't accept the same request.
 */
export const acceptEmergency = asyncHandler(async (req, res) => {
  const donor = req.user;
  const existing = await EmergencyRequest.findById(req.params.id);
  if (!existing) throw new ApiError(404, "Request not found");

  if (existing.type === "blood" && donor.bloodGroup && !COMPATIBLE_DONORS[existing.bloodGroup].includes(donor.bloodGroup)) {
    throw new ApiError(400, `${donor.bloodGroup} donors can't donate to ${existing.bloodGroup} patients`);
  }
  if (!donor.phone) throw new ApiError(400, "Please add your phone number in My Profile so the patient can reach you");

  const request = await EmergencyRequest.findOneAndUpdate(
    { _id: req.params.id, status: "Pending" },
    { status: "Accepted", acceptedDonor: donor._id, acceptedAt: new Date() },
    { new: true }
  )
    .populate("patient", PATIENT_FIELDS)
    .populate("acceptedDonor", DONOR_FIELDS)
    .populate("hospital", "hospitalName city address contact user");

  if (!request) throw new ApiError(409, "Another donor has already accepted this request");

  const what = describe(request);
  await notify(request.patient._id, {
    title: "❤️ A donor accepted your request",
    message: `${donor.name} (${donor.bloodGroup || "donor"}, ${donor.phone}) accepted your request for ${what}.`,
    type: "accepted",
    link: `/patient/requests/${request._id}`,
  });
  if (request.hospital?.user) {
    await notify(request.hospital.user, {
      title: "Donor assigned to an emergency",
      message: `${donor.name} will donate ${what} for ${request.patientName}.`,
      type: "match",
      link: `/hospital/emergencies`,
    });
  }

  res.json({ request, message: "Thank you! The patient has been notified." });
});

/** PATCH /api/emergencies/:id/complete (hospital that owns it, or the patient) */
export const completeEmergency = asyncHandler(async (req, res) => {
  const request = await EmergencyRequest.findById(req.params.id);
  if (!request) throw new ApiError(404, "Request not found");

  const isPatient = req.user.role === "patient" && String(request.patient) === String(req.user._id);
  const isHospital = req.user.role === "hospital" && String(request.hospital) === String(req.user.hospital?._id);
  if (!isPatient && !isHospital) throw new ApiError(403, "You can't complete this request");
  if (request.status !== "Accepted") throw new ApiError(400, "Only accepted requests can be marked completed");

  request.status = "Completed";
  request.completedAt = new Date();
  await request.save();

  await notify([request.patient, request.acceptedDonor].filter((u) => String(u) !== String(req.user._id)), {
    title: "✅ Donation completed",
    message: `The request for ${describe(request)} at ${request.hospitalName} is complete. Thank you for saving a life!`,
    type: "completed",
    link: "",
  });

  res.json({ request, message: "Request marked as completed" });
});

/** PATCH /api/emergencies/:id/cancel (patient owner) */
export const cancelEmergency = asyncHandler(async (req, res) => {
  const request = await EmergencyRequest.findOne({ _id: req.params.id, patient: req.user._id });
  if (!request) throw new ApiError(404, "Request not found");
  if (!["Pending", "Accepted"].includes(request.status)) throw new ApiError(400, `A ${request.status.toLowerCase()} request can't be cancelled`);

  request.status = "Cancelled";
  await request.save();

  if (request.acceptedDonor) {
    await notify(request.acceptedDonor, {
      title: "Request cancelled",
      message: `${request.patientName} cancelled the request for ${describe(request)}. Thank you for stepping up.`,
      type: "info",
    });
  }

  res.json({ request, message: "Request cancelled" });
});
