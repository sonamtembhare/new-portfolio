import { db } from "../config/db";
import { education } from "../db/schema";
import { eq } from "drizzle-orm";

export const getAllEducation = async () => {
    return await db.select().from(education);
};

export const createEducation = async (
    data: typeof education.$inferInsert
) => {
    const [result] = await db
        .insert(education)
        .values(data)
        .returning();

    return result;
};

export const updateEducation = async (
    id: number,
    data: Partial<typeof education.$inferInsert>
) => {
    const [result] = await db
        .update(education)
        .set(data)
        .where(eq(education.id, id))
        .returning();

    return result;
};

export const deleteEducation = async (id: number) => {
    const [result] = await db
        .delete(education)
        .where(eq(education.id, id))
        .returning();

    return result;
};