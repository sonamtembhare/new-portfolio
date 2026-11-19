
import { Router } from "express";
import {
    getSkills,
    addSkill,
    editSkill,
    removeSkill,
} from "../controllers/skill.controller";
import {
    authMiddleware,
    adminMiddleware,
} from "../middleware/auth.middleware";

const router = Router();

router.get("/", getSkills);

router.post("/", authMiddleware, adminMiddleware, addSkill);

router.put("/:id", authMiddleware, adminMiddleware, editSkill);
router.delete("/:id", authMiddleware, adminMiddleware, removeSkill);

export default router;
