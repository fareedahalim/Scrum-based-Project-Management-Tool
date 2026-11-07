
import { Request, Response, NextFunction } from "express";
import { AppError } from "../../shared/errors/AppError";
import logger from "../../config/logger";
import { ERROR_MESSAGES } from "../../domain/constants/errorMessages";

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    void next;
    void req;

    const statusCode =
        error instanceof AppError ? error.statusCode : 500;

    const message =
        statusCode === 500
            ? ERROR_MESSAGES.INTERNAL_SERVER_ERROR
            : error.message;

    if (statusCode === 500) {
        logger.error(ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }

    res.status(statusCode).json({
        success: false,
        message,
        data: null,
    });
};
