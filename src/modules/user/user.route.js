import { Router } from "express";
import { getChatUsers, getMyProfile, getUserProfile, updateMyProfile } from "./user.controller.js";
import { authGuard } from "../../middlewares/auth.middleware.js";
import { fieldsAWS } from "../../utils/aws.util.js";
import { handleValidationErrors } from "../../middlewares/validation.middleware.js";
import { updateProfileValidation } from "./user.validation.js";

const router = Router();

router.get("/me", authGuard, getMyProfile);
router.put(
  "/profile",
  authGuard,
  fieldsAWS("", [{ name: "profile_image", maxCount: 1 }]), // 🔥 SAME API
  updateProfileValidation,
  handleValidationErrors,
  updateMyProfile,
);

router.get("/chat-list", authGuard, getChatUsers);
router.get("/:id", authGuard, getUserProfile);

export default router;
