import { Router } from "express";
import { createDonation, getMyDonations, getHospitalDonations, decideDonation } from "../controllers/donationController.js";
import { protect, authorize, requireHospital } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.post("/", authorize("donor"), createDonation);
router.get("/mine", authorize("donor"), getMyDonations);
router.get("/hospital", authorize("hospital"), requireHospital, getHospitalDonations);
router.patch("/:id/status", authorize("hospital"), requireHospital, decideDonation);

export default router;
