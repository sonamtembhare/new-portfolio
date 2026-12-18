
import { desc, eq } from "drizzle-orm";
import { db } from "../config/db";
import { contacts, portfolio } from "../db/schema";

export const getContactInfo = async () => {
    const result = await db.select({
        email: portfolio.email,
        phone: portfolio.phone,
        linkedin: portfolio.linkedin,
        github: portfolio.github,
    }).from(portfolio);

    return result[0] ?? null;
};

export const createContact = async (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
}) => {
    const result = await db
        .insert(contacts)
        .values({
            name: data.name,
            email: data.email,
            subject: data.subject,
            message: data.message,
        })
        .returning();

    return result[0];
};

export const getContactMessages = async () => {
    return await db
        .select({
            id: contacts.id,
            name: contacts.name,
            email: contacts.email,
            subject: contacts.subject,
            message: contacts.message,
            replyMessage: contacts.replyMessage,
            repliedAt: contacts.repliedAt,
            createdAt: contacts.createdAt,
        })
        .from(contacts)
        .orderBy(desc(contacts.createdAt), desc(contacts.id));
};

export const getContactMessageById = async (id: number) => {
    const result = await db
        .select()
        .from(contacts)
        .where(eq(contacts.id, id))
        .limit(1);

    return result[0] ?? null;
};

export const markContactMessageReplied = async (
    id: number,
    replyMessage: string
) => {
    const result = await db
        .update(contacts)
        .set({
            replyMessage,
            repliedAt: new Date(),
        })
        .where(eq(contacts.id, id))
        .returning();

    return result[0] ?? null;
};

export const deleteContactMessage = async (id: number) => {
    const result = await db
        .delete(contacts)
        .where(eq(contacts.id, id))
        .returning();

    return result[0] ?? null;
};
