
import type { Request, Response, NextFunction } from "express";
import { isMailConfigured } from "../config/env";
import {
    createContact,
    deleteContactMessage,
    getContactInfo,
    getContactMessageById,
    getContactMessages,
    markContactMessageReplied,
} from "../models/contact.model";
import {
    MailNotConfiguredError,
    sendContactReply,
} from "../services/contact.service";

export const getContact = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const data = await getContactInfo();
        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

export const postContact = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { name, email, subject, message } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof email !== "string" ||
            !email.trim() ||
            typeof subject !== "string" ||
            !subject.trim() ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email, subject and message are required",
            });
        }

        const data = await createContact({
            name: name.trim(),
            email: email.trim(),
            subject: subject.trim(),
            message: message.trim(),
        });

        return res.status(201).json({
            success: true,
            message: "Contact message submitted successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const getAllContactMessages = async (
    _req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const data = await getContactMessages();
        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

export const removeContactMessage = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID",
            });
        }

        const deleted = await deleteContactMessage(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Message not found",
            });
        }

        return res.json({
            success: true,
            message: "Message deleted successfully",
            data: deleted,
        });
    } catch (error) {
        next(error);
    }
};

export const replyToContactMessage = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid message ID",
            });
        }

        const replyMessage =
            typeof req.body?.replyMessage === "string"
                ? req.body.replyMessage.trim()
                : "";

        if (!replyMessage) {
            return res.status(400).json({
                success: false,
                message: "Reply message is required",
            });
        }

        const original = await getContactMessageById(id);

        if (!original) {
            return res.status(404).json({
                success: false,
                message: "Message not found",
            });
        }

        if (!isMailConfigured) {
            return res.status(503).json({
                success: false,
                message:
                    "Email service is not configured. Please add SMTP settings to the backend .env file.",
            });
        }

        try {
            await sendContactReply({
                to: original.email,
                recipientName: original.name,
                originalSubject: original.subject,
                originalMessage: original.message,
                replyMessage,
            });
        } catch (error) {
            if (error instanceof MailNotConfiguredError) {
                return res.status(503).json({
                    success: false,
                    message:
                        "Email service is not configured. Please add SMTP settings to the backend .env file.",
                });
            }

            console.error("Send contact reply error:", error);
            return res.status(502).json({
                success: false,
                message:
                    "Failed to send reply email. Please check SMTP settings and try again.",
            });
        }

        const updated = await markContactMessageReplied(id, replyMessage);

        return res.json({
            success: true,
            message: "Reply sent successfully",
            data: updated,
        });
    } catch (error) {
        next(error);
    }
};
