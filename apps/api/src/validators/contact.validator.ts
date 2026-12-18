
import { z } from "zod";

export const contactSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    email: z.string().trim().email("Please enter a valid email"),
    subject: z.string().trim().min(3, "Subject must be at least 3 characters"),
    message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

export const replySchema = z.object({
    replyMessage: z
        .string()
        .trim()
        .min(2, "Reply message must be at least 2 characters")
        .max(5000, "Reply message is too long"),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ReplyInput = z.infer<typeof replySchema>;
