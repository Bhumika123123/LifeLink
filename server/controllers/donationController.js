import DonationRequest from "../models/DonationRequest.js";
import Hospital from "../models/Hospital.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import notify from "../utils/notify.js";

/**
 * POST /api/donations (donor)
 * The "Generate Donation Request" form - a donor offers blood / an organ to a hospital.
 */
export const createDonation = asyncHandler(async (req, res) => {
  const b = req.body;
  const hospital = await Hospital.findById(b.hospitalId);
  if (!hospital) throw new ApiError(400, "Please select a hospital");

  const isBlood = b.donationType === "Blood";
  const donorBloodGroup = isBlood ? b.bloodGroupDetail || b.bloodGroup : b.bloodGroup;

  if (isBlood) {
    if (!b.requiredUnits || Number(b.requiredUnits) < 1) throw new ApiError(400, "Required units must be at least 1.");
    if (!b.preferredDonationDate) throw new ApiError(400, "Preferred donation date is required.");
  } else if (!b.selectedOrgan) {
    throw new ApiError(400, "Please select an organ or tissue.");
  }

  const donation = await DonationRequest.create({
    donor: req.user._id,
    donorName: b.donorName,
    donorAge: b.age,
    gender: b.gender,
    donorBloodGroup,
    donorContact: b.phone,
    email: b.email,
    city: b.city,
    state: b.state,
    pincode: b.pincode,
    donationType: b.donationType,
    donationCategory: isBlood ? "Blood" : "Organ/Tissue",
    requirement: isBlood ? "Blood" : b.selectedOrgan,
    requiredBloodGroup: isBlood ? donorBloodGroup : "",
    requiredUnits: isBlood ? Number(b.requiredUnits) : undefined,
    preferredDonationDate: isBlood ? b.preferredDonationDate : undefined,
    selectedOrgan: isBlood ? "" : b.selectedOrgan,
    organCity: isBlood ? "" : b.organCity || b.city,
    additionalInfo: isBlood ? "" : b.additionalInfo || "",
    hospital: hospital._id,
    hospitalName: hospital.hospitalName,
    emergencyRequest: b.emergencyRequestId || null,
    healthInformation: {
      weight: b.weight,
      hemoglobin: b.hemoglobin,
      bloodPressure: b.bloodPressure,
      chronicDisease: b.chronicDisease,
      medication: b.medication,
      allergies: b.allergies,
      smoker: b.smoker,
    },
  });

  await notify(hospital.user, {
    title: "New donor request",
    message: `${donation.donorName} (${donorBloodGroup}) wants to donate ${isBlood ? "blood" : donation.selectedOrgan}.`,
    type: "match",
    link: "/hospital/donor-requests",
  });

  res.status(201).json({ donation, message: `Donation request generated for ${hospital.hospitalName}.` });
});

/** GET /api/donations/mine (donor) */
export const getMyDonations = asyncHandler(async (req, res) => {
  const filter = { donor: req.user._id };
  if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
  const donations = await DonationRequest.find(filter).sort({ createdAt: -1 });
  res.json({ donations });
});

/** GET /api/donations/hospital?status=Pending (hospital) */
export const getHospitalDonations = asyncHandler(async (req, res) => {
  const hospitalId = req.user.hospital?._id;
  const all = await DonationRequest.find({ hospital: hospitalId }).sort({ createdAt: -1 });

  const summary = {
    total: all.length,
    pending: all.filter((d) => d.status === "Pending").length,
    accepted: all.filter((d) => d.status === "Accepted").length,
    rejected: all.filter((d) => d.status === "Rejected").length,
  };

  const status = req.query.status;
  const donations = status && status !== "All" ? all.filter((d) => d.status === status) : all;
  res.json({ donations, summary });
});

/** PATCH /api/donations/:id/status { status: "Accepted" | "Rejected" } (hospital) */
export const decideDonation = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["Accepted", "Rejected"].includes(status)) throw new ApiError(400, "Status must be Accepted or Rejected");

  const donation = await DonationRequest.findOneAndUpdate(
    { _id: req.params.id, hospital: req.user.hospital?._id, status: "Pending" },
    { status, decidedAt: new Date() },
    { new: true }
  );
  if (!donation) throw new ApiError(404, "Request not found or already decided");

  await notify(donation.donor, {
    title: status === "Accepted" ? "🎉 Your donation request was accepted" : "Donation request update",
    message: status === "Accepted"
      ? `${donation.hospitalName} accepted your ${donation.requirement.toLowerCase()} donation request. They will contact you soon.`
      : `${donation.hospitalName} could not accept your ${donation.requirement.toLowerCase()} donation request this time.`,
    type: status === "Accepted" ? "accepted" : "rejected",
    link: "/donor/donations",
  });

  res.json({ donation, message: `Request ${status.toLowerCase()}` });
});
