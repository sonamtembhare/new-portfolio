
import type { Request, Response, NextFunction } from "express";
import {
    getAllProjects,
    createProject,
    updateProject,
    deleteProject,
} from "../models/project.model";

export const getProjects = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const data = await getAllProjects();
        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

export const addProject = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            title,
            description,
            techStack,
            liveUrl,
            githubUrl,
            imageUrl,
            featured,
        } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof techStack !== "string" || !techStack.trim()
        ) {
            res.status(400).json({
                success: false,
                message: "Title, description and techStack are required",
            });
            return;
        }

        const project = await createProject({
            title: title.trim(),
            description: description.trim(),
            techStack: techStack.trim(),
            liveUrl,
            githubUrl,
            imageUrl,
            featured,
        });

        res.status(201).json({
            success: true,
            message: "Project added successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};

export const editProject = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
            return;
        }

        const {
            title,
            description,
            techStack,
            liveUrl,
            githubUrl,
            imageUrl,
            featured,
        } = req.body;

        if (
            typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof techStack !== "string" || !techStack.trim()
        ) {
            res.status(400).json({
                success: false,
                message: "Title, description and techStack are required",
            });
            return;
        }

        const project = await updateProject(id, {
            title: title.trim(),
            description: description.trim(),
            techStack: techStack.trim(),
            liveUrl: liveUrl ?? null,
            githubUrl: githubUrl ?? null,
            imageUrl: imageUrl ?? null,
            featured: featured ?? false,
        });

        if (!project) {
            res.status(404).json({
                success: false,
                message: "Project not found",
            });
            return;
        }

        res.json({
            success: true,
            message: "Project updated successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};



export const removeProject = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                success: false,
                message: "Invalid project ID",
            });
            return;
        }

        const project = await deleteProject(id);

        if (!project) {
            res.status(404).json({
                success: false,
                message: "Project not found",
            });
            return;
        }

        res.json({
            success: true,
            message: "Project deleted successfully",
            data: project,
        });
    } catch (error) {
        next(error);
    }
};
