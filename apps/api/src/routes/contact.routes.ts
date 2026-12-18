
import { Router } from "express";
import {
    getAllContactMessages,
    getContact,
    postContact,
    removeContactMessage,
    replyToContactMessage,
} from "../controllers/contact.controller";
import {
    adminMiddleware,
    authMiddleware,
} from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { contactSchema, replySchema } from "../validators/contact.validator";

const router = Router();

router.get("/", getContact);
router.post("/", validate(contactSchema), postContact);

// Protected routes: only admin can view and delete contact messages
router.get(
    "/messages",
    authMiddleware,
    adminMiddleware,
    getAllContactMessages
);
router.delete(
    "/messages/:id",
    authMiddleware,
    adminMiddleware,
    removeContactMessage
);
router.post(
    "/messages/:id/reply",
    authMiddleware,
    adminMiddleware,
    validate(replySchema),
    replyToContactMessage
);

export default router;
