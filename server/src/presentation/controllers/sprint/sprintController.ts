
import { inject, injectable } from "tsyringe";
import { Response } from "express";

import { AuthRequest } from "../../middlewares/auth/authMiddleware";

import { ICreateSprintUseCase } from "../../../application/interface/sprint/ICreateSprintUseCase";
import { IGetSprintsByProjectUseCase } from "../../../application/interface/sprint/IGetSprintsByProjectUseCase";
import { IGetSprintByIdUseCase } from "../../../application/interface/sprint/IGetSprintByIdUseCase";
import { IGetSprintBacklogUseCase } from "../../../application/interface/sprint/IGetSprintBacklogUseCase";
import { IGetAvailableStoriesForSprintUseCase } from "../../../application/interface/sprint/IGetAvailableStoriesForSprintUseCase";
import { IAddStoryToSprintUseCase } from "../../../application/interface/sprint/IAddStoryToSprintUseCase";
import { IRemoveStoryFromSprintUseCase } from "../../../application/interface/sprint/IRemoveStoryFromSprintUseCase";
import { IStartSprintUseCase } from "../../../application/interface/sprint/IStartSprintUseCase";
import { CreateSprintDTO } from "../../../application/dtos/sprint/requestDTOs/CreateSprintDTO";
import { IGetSprintReportUseCase } from "../../../application/interface/sprint/IGetSprintReportUseCase";
import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { ERROR_MESSAGES, PROJECT_ERRORS } from "../../../domain/constants/errorMessages";

import { sendSuccess, sendError } from "../../../shared/utils/apiResponse";
import { ICompleteSprintUseCase } from "../../../application/interface/sprint/ICompleteSprintUseCase";

@injectable()
export class SprintController {
    constructor(
        @inject("ICreateSprintUseCase")
        private readonly _createSprintUseCase: ICreateSprintUseCase,

        @inject("IGetSprintsByProjectUseCase")
        private readonly _getSprintsByProjectUseCase: IGetSprintsByProjectUseCase,

        @inject("IGetSprintByIdUseCase")
        private readonly _getSprintByIdUseCase: IGetSprintByIdUseCase,

        @inject("IGetSprintBacklogUseCase")
        private readonly _getSprintBacklogUseCase: IGetSprintBacklogUseCase,

        @inject("IGetAvailableStoriesForSprintUseCase")
        private readonly _getAvailableStoriesForSprintUseCase: IGetAvailableStoriesForSprintUseCase,

        @inject("IAddStoryToSprintUseCase")
        private readonly _addStoryToSprintUseCase: IAddStoryToSprintUseCase,

        @inject("IRemoveStoryFromSprintUseCase")
        private readonly _removeStoryFromSprintUseCase: IRemoveStoryFromSprintUseCase,

        @inject("IStartSprintUseCase")
        private readonly _startSprintUseCase: IStartSprintUseCase,

        @inject("ICompleteSprintUseCase")
        private readonly _completeSprintUseCase: ICompleteSprintUseCase,

        @inject("IGetSprintReportUseCase")
        private readonly _getSprintReportUseCase: IGetSprintReportUseCase,
    ) { }


    // Create Sprint
    createSprint = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;

            const dto: CreateSprintDTO = {
                ...req.body,
                projectId,
            };

            const userId = req.user!.userId;

            const sprint = await this._createSprintUseCase.execute(
                dto,
                userId,
            );

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                "Sprint created successfully.",
                sprint,
            );
        } catch (error: unknown) {
            console.error("Create Sprint Error:", error);

            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === PROJECT_ERRORS.PROJECT_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (
                message.includes("Only the active Scrum Master")
            ) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message.includes("required") ||
                message.includes("capacity") ||
                message.includes("date") ||
                message.includes("timeline")
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            } else if (message.includes("overlaps")) {
                status = HTTP_STATUS.CONFLICT;
            }

            sendError(res, status, message);
        }
    };

    // Get all Sprints by Project ID
    getSprintsByProject = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const userId = req.user!.userId;

            const sprints =
                await this._getSprintsByProjectUseCase.execute(
                    projectId,
                    userId,
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprints fetched successfully.",
                sprints,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message,
            );
        }
    };

    // Get Sprint by ID
    getSprintById = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const sprintId = req.params.sprintId as string;
            const userId = req.user!.userId;

            const sprint = await this._getSprintByIdUseCase.execute(
                sprintId,
                userId,
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint fetched successfully.",
                sprint,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === "Sprint not found.") {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            }

            sendError(res, status, message);
        }
    };

    // Get Sprint Backlog
    getSprintBacklog = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const sprintId = req.params.sprintId as string;
            const userId = req.user!.userId;

            const backlog =
                await this._getSprintBacklogUseCase.execute(
                    projectId,
                    sprintId,
                    userId,
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint backlog fetched successfully.",
                backlog,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === "Sprint not found.") {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            }

            sendError(res, status, message);
        }
    };

    // Get Available Product Backlog Stories
    getAvailableStoriesForSprint = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const userId = req.user!.userId;

            const stories =
                await this._getAvailableStoriesForSprintUseCase.execute(
                    projectId,
                    userId,
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Available stories fetched successfully.",
                stories,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === "Project not found.") {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            }

            sendError(res, status, message);
        }
    };

    // Add Story to Sprint
    addStoryToSprint = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const sprintId = req.params.sprintId as string;
            const storyId = req.params.storyId as string;
            const userId = req.user!.userId;

            const story =
                await this._addStoryToSprintUseCase.execute(
                    projectId,
                    sprintId,
                    storyId,
                    userId,
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Story added to Sprint successfully.",
                story,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (
                message === "Project not found." ||
                message === "Sprint not found." ||
                message === "Story not found."
            ) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message.includes("already assigned") ||
                message.includes("Unable to add")
            ) {
                status = HTTP_STATUS.CONFLICT;
            } else if (
                message.includes("Only READY") ||
                message.includes("Story Points") ||
                message.includes("capacity") ||
                message.includes("planned") ||
                message.includes("Archived")
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            }

            sendError(res, status, message);
        }
    };

    // Remove Story from Sprint
    removeStoryFromSprint = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const sprintId = req.params.sprintId as string;
            const storyId = req.params.storyId as string;
            const userId = req.user!.userId;

            const story =
                await this._removeStoryFromSprintUseCase.execute(
                    projectId,
                    sprintId,
                    storyId,
                    userId,
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Story removed from Sprint successfully.",
                story,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (
                message === "Project not found." ||
                message === "Sprint not found." ||
                message === "Story not found."
            ) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message.includes("not assigned") ||
                message.includes("Unable to remove")
            ) {
                status = HTTP_STATUS.CONFLICT;
            } else if (
                message.includes("planned") ||
                message.includes("Archived")
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            }

            sendError(res, status, message);
        }
    };

    // Start Sprint
    startSprint = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const sprintId = req.params.sprintId as string;
            const userId = req.user!.userId;

            const sprint = await this._startSprintUseCase.execute(
                projectId,
                sprintId,
                userId,
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint started successfully.",
                sprint,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (
                message === "Project not found." ||
                message === "Sprint not found."
            ) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (
                message.includes("Only the active Scrum Master") ||
                message === ERROR_MESSAGES.FORBIDDEN
            ) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message.includes("already active") ||
                message.includes("Unable to start")
            ) {
                status = HTTP_STATUS.CONFLICT;
            } else if (
                message.includes("required") ||
                message.includes("goal") ||
                message.includes("Story") ||
                message.includes("capacity") ||
                message.includes("archived") ||
                message.includes("completed") ||
                message.includes("planned")
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            }

            sendError(res, status, message);
        }
    };

    // Complete Sprint
    completeSprint = async (
        req: AuthRequest,
        res: Response,
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const sprintId = req.params.sprintId as string;
            const userId = req.user!.userId;

            const sprint = await this._completeSprintUseCase.execute(
                projectId,
                sprintId,
                userId,
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint completed successfully.",
                sprint,
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (
                message === "Project not found." ||
                message === "Sprint not found."
            ) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (
                message.includes("Only the active Scrum Master") ||
                message === ERROR_MESSAGES.FORBIDDEN
            ) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message.includes("Unable to complete")
            ) {
                status = HTTP_STATUS.CONFLICT;
            } else if (
                message.includes("Only an active Sprint")
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            }

            sendError(res, status, message);
        }
    };

    // Get Sprint Report
getSprintReport = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const projectId = req.params.projectId as string;
        const sprintId = req.params.sprintId as string;
        const userId = req.user!.userId;

        const report = await this._getSprintReportUseCase.execute(
            projectId,
            sprintId,
            userId
        );

        sendSuccess(
            res,
            HTTP_STATUS.OK,
            "Sprint report fetched successfully.",
            report
        );
    } catch (error: unknown) {
        const message =
            error instanceof Error
                ? error.message
                : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

        let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

        if (message === "Sprint not found.") {
            status = HTTP_STATUS.NOT_FOUND;
        } else if (message === ERROR_MESSAGES.FORBIDDEN) {
            status = HTTP_STATUS.FORBIDDEN;
        }

        sendError(res, status, message);
    }
};
}
