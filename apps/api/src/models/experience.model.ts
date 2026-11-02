import { db } from "../config/db";
import { experience } from "../db/schema";
import { eq } from "drizzle-orm";

export const getAllExperience = async () => {
    return await db.select().from(experience);
};

export const createExperience = async (
    data: typeof experience.$inferInsert
) => {
    const [result] = await db
        .insert(experience)
        .values(data)
        .returning();

    return result;
};

export const updateExperience = async (
    id: number,
    data: Partial<typeof experience.$inferInsert>
) => {
    const [result] = await db
        .update(experience)
        .set(data)
        .where(eq(experience.id, id))
        .returning();

    return result;
};

export const deleteExperience = async (id: number) => {
    const [result] = await db
        .delete(experience)
        .where(eq(experience.id, id))
        .returning();

    return result;
};