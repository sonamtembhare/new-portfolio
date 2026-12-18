import { Router } from "express";
import {
    getEducation,
    addEducation,
    editEducation,
    removeEducation,
} from "../controllers/education.controller";
import {
    authMiddleware,
    adminMiddleware,
} from "../middleware/auth.middleware";

const router = Router();

// Public route: anyone can view education
router.get("/", getEducation);

// Protected routes: only admin can add, edit, or delete education
router.post("/", authMiddleware, adminMiddleware, addEducation);
router.put("/:id", authMiddleware, adminMiddleware, editEducation);
router.delete("/:id", authMiddleware, adminMiddleware, removeEducation);

export default router;