import { Response } from "express";

export interface ApiResponse<T = null> {
    success: boolean;
    message: string;
    data: T | null;
}

export const sendSuccess = (
    res: Response,
    statusCode: number,
    message: string,
    data: unknown = null
): void => {
    res.status(statusCode).json({
        success: true,
        message,
        data,
    });
};

export const sendError = (
    res: Response,
    statusCode: number,
    message: string
): void => {
    res.status(statusCode).json({
        success: false,
        message,
        data: null,
    });
};