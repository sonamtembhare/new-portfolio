import { Router } from "express";
import {
    getExperience,
    addExperience,
    editExperience,
    removeExperience,
} from "../controllers/experience.controller";
import {
    authMiddleware,
    adminMiddleware,
} from "../middleware/auth.middleware";

const router = Router();

// Public route: anyone can view experience
router.get("/", getExperience);

// Protected routes: only admin can add, edit, or delete experience
router.post("/", authMiddleware, adminMiddleware, addExperience);
router.put("/:id", authMiddleware, adminMiddleware, editExperience);
router.delete("/:id", authMiddleware, adminMiddleware, removeExperience);

export default router;