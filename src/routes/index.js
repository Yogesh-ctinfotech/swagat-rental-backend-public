import { Router } from "express";

import authRoutes from "../modules/auth/auth.route.js";
import userRoutes from "../modules/user/user.route.js";
// import chatRoutes from "../modules/chat/chat.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
// router.use("/chat", chatRoutes);

export default router;
