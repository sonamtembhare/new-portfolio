import { Router } from "express";
import {
    getExperience,
    addExperience,
    editExperience,
    removeExperience,
} from "../controllers/experience.controller";

const router = Router();

router.get("/", getExperience);
router.post("/", addExperience);
router.put("/:id", editExperience);
router.delete("/:id", removeExperience);

export default router;