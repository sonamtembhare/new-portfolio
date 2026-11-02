import { Router } from "express";
import {
    getEducation,
    addEducation,
    editEducation,
    removeEducation,
} from "../controllers/education.controller";

const router = Router();

router.get("/", getEducation);
router.post("/", addEducation);
router.put("/:id", editEducation);
router.delete("/:id", removeEducation);

export default router;