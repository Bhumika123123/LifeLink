import { Router } from "express";
import { register, registerHospital, login, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/register-hospital", registerHospital);
router.post("/login", login);
router.get("/me", protect, getMe);

export default router;
