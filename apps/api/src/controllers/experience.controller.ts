import { Request, Response } from "express";
import {
    getAllExperience,
    createExperience,
    updateExperience,
    deleteExperience,
} from "../models/experience.model";

export const getExperience = async (req: Request, res: Response) => {
    try {
        const data = await getAllExperience();

        return res.status(200).json({
            success: true,
            message: "Experience fetched successfully",
            data,
        });
    } catch (error) {
        console.error("Get Experience Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch experience",
        });
    }
};

export const addExperience = async (req: Request, res: Response) => {
    try {
        const {
            jobTitle,
            company,
            employmentType,
            location,
            startYear,
            endYear,
            description,
            isCurrent,
        } = req.body;

        if (!jobTitle || !startYear) {
            return res.status(400).json({
                success: false,
                message: "Job title and start year are required",
            });
        }

        const data = await createExperience({
            jobTitle,
            company: company || null,
            employmentType: employmentType || null,
            location: location || null,
            startYear: Number(startYear),
            endYear: endYear ? Number(endYear) : null,
            description: description || null,
            isCurrent: isCurrent ?? true,
        });

        return res.status(201).json({
            success: true,
            message: "Experience created successfully",
            data,
        });
    } catch (error) {
        console.error("Add Experience Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create experience",
        });
    }
};

export const editExperience = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid experience ID",
            });
        }

        const data = await updateExperience(id, req.body);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Experience not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Experience updated successfully",
            data,
        });
    } catch (error) {
        console.error("Edit Experience Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update experience",
        });
    }
};

export const removeExperience = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid experience ID",
            });
        }

        const data = await deleteExperience(id);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Experience not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Experience deleted successfully",
            data,
        });
    } catch (error) {
        console.error("Remove Experience Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete experience",
        });
    }
};