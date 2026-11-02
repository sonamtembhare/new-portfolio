
import { z } from "zod";

export const projectSchema = z.object({
    title: z.string().trim().min(2, "Project title is required"),
    description: z.string().trim().min(10, "Description must be at least 10 characters"),
    techStack: z.string().trim().min(1, "Technologies are required"),
    liveUrl: z.string().url("Please enter a valid live URL").optional().or(z.literal("")),
    githubUrl: z.string().url("Please enter a valid GitHub URL").optional().or(z.literal("")),
    imageUrl: z.string().url("Please enter a valid image URL").optional().or(z.literal("")),
    featured: z.boolean().default(false),
});

export type ProjectInput = z.infer<typeof projectSchema>;
