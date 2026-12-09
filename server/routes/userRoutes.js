import { Router } from "express";
import { updateProfile, updateAvatar } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { avatarUpload } from "../middleware/upload.js";

const router = Router();

router.put("/profile", protect, updateProfile);
router.put("/avatar", protect, avatarUpload, updateAvatar);

export default router;
