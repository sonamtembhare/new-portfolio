import type { Request, Response, NextFunction } from "express";
import {
    getAllEducation,
    createEducation,
    updateEducation,
    deleteEducation,
} from "../models/education.model";

export const getEducation = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const data = await getAllEducation();
        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

export const addEducation = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            degree,
            field,
            institution,
            university,
            startYear,
            endYear,
            description,
        } = req.body;

        if (!degree || !institution) {
            return res.status(400).json({
                success: false,
                message: "Degree and institution are required",
            });
        }

        const data = await createEducation({
            degree,
            field: field || null,
            institution,
            university: university || null,
            startYear: startYear ? Number(startYear) : null,
            endYear: endYear ? Number(endYear) : null,
            description: description || null,
        });

        res.status(201).json({
            success: true,
            message: "Education added successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const editEducation = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid education ID",
            });
        }

        const data = await updateEducation(id, req.body);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Education not found",
            });
        }

        res.json({
            success: true,
            message: "Education updated successfully",
            data,
        });
    } catch (error) {
        next(error);
    }
};

export const removeEducation = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid education ID",
            });
        }

        const data = await deleteEducation(id);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Education not found",
            });
        }

        res.json({
            success: true,
            message: "Education deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};