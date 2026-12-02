
// import { Request, Response, NextFunction } from "express";
// import { AppError } from "../../shared/errors/AppError";
// import logger from "../../config/logger";
// import { ERROR_MESSAGES } from "../../domain/constants/errorMessages";

// export const errorHandler = (
//     error: Error,
//     req: Request,
//     res: Response,
//     next: NextFunction
// ): void => {

//     console.log("========== ERROR HANDLER ==========");
//     console.log("Error message:", error.message);
//     console.log("Error name:", error.name);
//     console.log("Error constructor:", error.constructor.name);
//     console.log("Is AppError:", error instanceof AppError);
//     console.log("Status code:", (error as AppError).statusCode);
//     console.log("===================================");

//     const statusCode =
//         error instanceof AppError ? error.statusCode : 500;

//     const message =
//         error instanceof AppError
//             ? error.message
//             : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

//     if (statusCode === 500) {
//         logger.error("Unexpected server error", {
//             error: error.message,
//             stack: error.stack,
//         });
//     }

//     res.status(statusCode).json({
//         success: false,
//         message,
//         data: null,
//     });
// };

import { Request, Response, NextFunction } from "express";
import { AppError } from "../../shared/errors/AppError";
import logger from "../../config/logger";
import {
    ERROR_MESSAGES,
    TEAM_ERRORS,
} from "../../domain/constants/errorMessages";

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    void next;
    void req;

    const mongoError = error as Error & {
        code?: number;
    };

    let statusCode = 500;
    let message = ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

    if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
    } else if (mongoError.code === 11000) {
        statusCode = 409;
        message = TEAM_ERRORS.USER_ALREADY_BELONGS_TO_TEAM;
    }

    if (statusCode === 500) {
        logger.error("Internal Server Error", {
            error: error.message,
        });
    }

    res.status(statusCode).json({
        success: false,
        message,
        data: null,
    });
};
