import { Router } from "express";
import {
  createEmergency, getMyEmergencies, getMatches, getAcceptedByMe, getHospitalEmergencies,
  getEmergency, acceptEmergency, completeEmergency, cancelEmergency,
} from "../controllers/emergencyController.js";
import { protect, authorize, requireHospital } from "../middleware/auth.js";

const router = Router();

router.use(protect); // every emergency route needs a logged-in user

router.post("/", authorize("patient"), createEmergency);
router.get("/mine", authorize("patient"), getMyEmergencies);
router.get("/matches", authorize("donor"), getMatches);
router.get("/accepted", authorize("donor"), getAcceptedByMe);
router.get("/hospital", authorize("hospital"), requireHospital, getHospitalEmergencies);
router.get("/:id", getEmergency);
router.patch("/:id/accept", authorize("donor"), acceptEmergency);
router.patch("/:id/complete", authorize("patient", "hospital"), completeEmergency);
router.patch("/:id/cancel", authorize("patient"), cancelEmergency);

export default router;
