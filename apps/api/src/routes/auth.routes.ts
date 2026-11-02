
import { Router } from "express";
import {
    login,
    register,
    refreshAccessToken,
} from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import {
    loginSchema,
    registerSchema,
} from "../validators/auth.validator";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", refreshAccessToken);

export default router;
