
import { Router } from "express";
import {
    getProjects,
    addProject,
    editProject,
    removeProject,
} from "../controllers/project.controller";
import {
    authMiddleware,
    adminMiddleware,
} from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { projectSchema } from "../validators/project.validator";

const router = Router();

// Public route: Anyone can view projects
router.get("/", getProjects);

// Protected route: Only admin can add projects
router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    validate(projectSchema),
    addProject
);
// Protected route: Only admin can update projects
router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    validate(projectSchema),
    editProject
);


// Protected route: Only admin can delete projects
router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    removeProject
);

export default router;
