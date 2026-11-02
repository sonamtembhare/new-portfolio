
import { eq } from "drizzle-orm";
import { db } from "../config/db";
import { projects } from "../db/schema";

export const getAllProjects = async () => {
    return await db.select().from(projects);
};

export const getFeaturedProjects = async () => {
    return await db
        .select()
        .from(projects)
        .where(eq(projects.featured, true));
};

export const createProject = async (data: {
    title: string;
    description: string;
    techStack: string;
    liveUrl?: string | null;
    githubUrl?: string | null;
    imageUrl?: string | null;
    featured?: boolean;
}) => {
    const [project] = await db
        .insert(projects)
        .values({
            title: data.title,
            description: data.description,
            techStack: data.techStack,
            liveUrl: data.liveUrl ?? null,
            githubUrl: data.githubUrl ?? null,
            imageUrl: data.imageUrl ?? null,
            featured: data.featured ?? false,
        })
        .returning();

    return project;
};

export const updateProject = async (
    id: number,
    data: {
        title?: string;
        description?: string;
        techStack?: string;
        liveUrl?: string | null;
        githubUrl?: string | null;
        imageUrl?: string | null;
        featured?: boolean;
    }
) => {
    const [project] = await db
        .update(projects)
        .set(data)
        .where(eq(projects.id, id))
        .returning();

    return project;
};

export const deleteProject = async (id: number) => {
    const [project] = await db
        .delete(projects)
        .where(eq(projects.id, id))
        .returning();

    return project;
};
