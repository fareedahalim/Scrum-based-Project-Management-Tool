import { inject, injectable } from "tsyringe";
import { Response } from "express";
import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { MESSAGES } from "../../../domain/constants/messages";
import { ERROR_MESSAGES, TASK_ERRORS } from "../../../domain/constants/errorMessages";

import { AuthRequest } from "../../middlewares/auth/authMiddleware";

// Task use cases
import { ICreateTaskUseCase } from "../../../application/interface/task/ICreateTaskUseCase";
import { IGetTasksByStoryUseCase } from "../../../application/interface/task/IGetTasksByStoryUseCase";
import { IAssignTaskUseCase } from "../../../application/interface/task/IAssignTaskUseCase";
import { IUpdateTaskUseCase } from "../../../application/interface/task/IUpdateTaskUseCase";
import { IUpdateTaskStatusUseCase } from "../../../application/interface/task/IUpdateTaskStatusUseCase";

// Task DTOs
import { CreateTaskDTO } from "../../../application/dtos/task/requestDTOs/CreateTaskDTO";
import { AssignTaskDTO } from "../../../application/dtos/task/requestDTOs/AssignTaskDTO";
import { UpdateTaskDTO } from "../../../application/dtos/task/requestDTOs/UpdateTaskDTO";
import { UpdateTaskStatusDTO } from "../../../application/dtos/task/requestDTOs/UpdateTaskStatusDTO";

// Comment use cases
import { ICreateCommentUseCase } from "../../../application/interface/task/comment/ICreateCommentUseCase";
import { IGetCommentsByTaskUseCase } from "../../../application/interface/task/comment/IGetCommentsByTaskUseCase";
import { IUpdateCommentUseCase } from "../../../application/interface/task/comment/IUpdateCommentUseCase";
import { IDeleteCommentUseCase } from "../../../application/interface/task/comment/IDeleteCommentUseCase";

import logger from "../../../config/logger";
import { sendError, sendSuccess } from "../../../shared/utils/apiResponse";
import { IGetDeveloperTasksUseCase } from "../../../application/interface/task/IGetDeveloperTasksUseCase";
import { IGetTasksBySprintUseCase } from "../../../application/interface/task/IGetTasksBySprintUseCase";
import { IGetTasksByProjectUseCase } from "../../../application/interface/task/IGetTasksByProjectUseCase";
import { ProjectPriority } from "../../../domain/enums/ProjectPriority";

@injectable()
export class TaskController {
    constructor(
        // Task use cases
        @inject("ICreateTaskUseCase")
        private _createTaskUseCase: ICreateTaskUseCase,

        @inject("IGetTasksByStoryUseCase")
        private _getTasksByStoryUseCase: IGetTasksByStoryUseCase,

        @inject("IAssignTaskUseCase")
        private _assignTaskUseCase: IAssignTaskUseCase,

        @inject("IUpdateTaskUseCase")
        private _updateTaskUseCase: IUpdateTaskUseCase,

        @inject("IUpdateTaskStatusUseCase")
        private _updateTaskStatusUseCase: IUpdateTaskStatusUseCase,

        @inject("IGetDeveloperTasksUseCase")
        private _getDeveloperTasksUseCase: IGetDeveloperTasksUseCase,

        @inject("IGetTasksBySprintUseCase")
        private _getTasksBySprintUseCase: IGetTasksBySprintUseCase,


        // Comment use cases
        @inject("ICreateCommentUseCase")
        private _createCommentUseCase: ICreateCommentUseCase,

        @inject("IGetCommentsByTaskUseCase")
        private _getCommentsByTaskUseCase: IGetCommentsByTaskUseCase,

        @inject("IUpdateCommentUseCase")
        private _updateCommentUseCase: IUpdateCommentUseCase,

        @inject("IDeleteCommentUseCase")
        private _deleteCommentUseCase: IDeleteCommentUseCase,

        @inject("IGetTasksByProjectUseCase")
        private readonly _getTasksByProjectUseCase: IGetTasksByProjectUseCase,
    ) { }

    // CREATE TASK
    createTask = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const dto: CreateTaskDTO = req.body;
            const createdBy = req.user!.userId;

            const task = await this._createTaskUseCase.execute(
                dto,
                createdBy
            );

            logger.info("Task created successfully", {
                storyId: dto.storyId,
                userId: createdBy,
            });

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                MESSAGES.TASK.TASK_CREATED_SUCCESSFULLY,
                task
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_CREATION_FAILED;

            const status = this.getErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to create task", {
                    error: message,
                });
            } else {
                logger.warn("Task creation request rejected", {
                    status,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // GET TASKS BY STORY
    getTasksByStory = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const storyId = req.params.storyId as string;

        try {
            const tasks =
                await this._getTasksByStoryUseCase.execute(storyId);

            logger.info("Story tasks fetched successfully", {
                storyId,
                userId: req.user!.userId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TASK.TASKS_FETCHED_SUCCESSFULLY,
                tasks
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_FETCH_FAILED;

            const status = this.getErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to fetch story tasks", {
                    storyId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // GET TASKS BY PROJECT
    
// GET TASKS BY PROJECT
getTasksByProject = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    const projectId = req.params.projectId as string;
    const userId = req.user!.userId;
    const priority =
    typeof req.query.priority === "string"
        ? (req.query.priority as ProjectPriority)
        : undefined;



    try {
        const tasks = await this._getTasksByProjectUseCase.execute(
            projectId,
            userId,
            priority
        );

        logger.info("Project tasks fetched successfully", {
            projectId,
            userId,
            totalTasks: tasks.length,
        });

        sendSuccess(
            res,
            HTTP_STATUS.OK,
            "Project tasks fetched successfully.",
            tasks
        );
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : TASK_ERRORS.TASK_FETCH_FAILED;

        const status = this.getErrorStatus(message);

        if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
            logger.error("Failed to fetch project tasks", {
                projectId,
                userId,
                error: message,
            });
        }

        sendError(res, status, message);
    }
};

    // ASSIGN TASK
    assignTask = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const dto: AssignTaskDTO = req.body;
            const assignedBy = req.user!.userId;

            const task = await this._assignTaskUseCase.execute(
                dto,
                assignedBy
            );

            logger.info("Task assigned successfully", {
                taskId: dto.taskId,
                developerId: dto.developerId,
                userId: assignedBy,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TASK.TASK_ASSIGNED_SUCCESSFULLY,
                task
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_ASSIGNMENT_FAILED;

            const status = this.getErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to assign task", {
                    error: message,
                });
            } else {
                logger.warn("Task assignment request rejected", {
                    status,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // UPDATE TASK
    updateTask = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const projectId = req.params.projectId as string;
        const taskId = req.params.taskId as string;

        try {
            const dto: UpdateTaskDTO = req.body;
            const updatedBy = req.user!.userId;

            const task = await this._updateTaskUseCase.execute(
                projectId,
                taskId,
                dto,
                updatedBy
            );

            logger.info("Task updated successfully", {
                projectId,
                taskId,
                userId: updatedBy,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TASK.TASK_UPDATED_SUCCESSFULLY,
                task
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_UPDATION_FAILED;

            const status = this.getErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to update task", {
                    projectId,
                    taskId,
                    error: message,
                });
            } else {
                logger.warn("Task update request rejected", {
                    projectId,
                    taskId,
                    status,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // UPDATE TASK STATUS
    updateTaskStatus = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const projectId = req.params.projectId as string;
        const taskId = req.params.taskId as string;

        try {
            const dto: UpdateTaskStatusDTO = req.body;
            const updatedBy = req.user!.userId;

            const task = await this._updateTaskStatusUseCase.execute(
                projectId,
                taskId,
                dto,
                updatedBy
            );

            logger.info("Task status updated successfully", {
                projectId,
                taskId,
                status: dto.status,
                userId: updatedBy,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TASK.TASK_STATUS_UPDATED_SUCCESSFULLY,
                task
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_UPDATION_FAILED;

            const status = this.getErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to update task status", {
                    projectId,
                    taskId,
                    error: message,
                });
            } else {
                logger.warn("Task status update request rejected", {
                    projectId,
                    taskId,
                    status,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // CREATE COMMENT
    createComment = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const taskId = req.params.taskId as string;
        const userId = req.user!.userId;

        try {
            const { content } = req.body;

            const comment = await this._createCommentUseCase.execute(
                taskId,
                content,
                userId
            );

            logger.info("Task comment created successfully", {
                taskId,
                userId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                "Comment created successfully.",
                comment
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to create comment.";

            const status = this.getCommentErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to create task comment", {
                    taskId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // GET COMMENTS BY TASK
    getCommentsByTask = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const taskId = req.params.taskId as string;
        const userId = req.user!.userId;

        try {
            const comments =
                await this._getCommentsByTaskUseCase.execute(
                    taskId,
                    userId
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Task comments fetched successfully.",
                comments
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to fetch comments.";

            const status = this.getCommentErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to fetch task comments", {
                    taskId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // UPDATE COMMENT
    updateComment = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const commentId = req.params.commentId as string;
        const userId = req.user!.userId;

        try {
            const { content } = req.body;

            const comment = await this._updateCommentUseCase.execute(
                commentId,
                content,
                userId
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Comment updated successfully.",
                comment
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to update comment.";

            const status = this.getCommentErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to update task comment", {
                    commentId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // DELETE COMMENT
    deleteComment = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const commentId = req.params.commentId as string;
        const userId = req.user!.userId;

        try {
            await this._deleteCommentUseCase.execute(
                commentId,
                userId
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Comment deleted successfully."
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to delete comment.";

            const status = this.getCommentErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to delete task comment", {
                    commentId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };


    getDeveloperTasks = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const developerId = req.user!.userId;

        try {
            const tasks =
                await this._getDeveloperTasksUseCase.execute(
                    developerId
                );

            logger.info("Developer tasks fetched successfully", {
                developerId,
                totalTasks: tasks.length,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Developer tasks fetched successfully.",
                tasks
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_FETCH_FAILED;

            logger.error("Failed to fetch developer tasks", {
                developerId,
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };


    // GET TASKS BY SPRINT
    getTasksBySprint = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const projectId = req.params.projectId as string;
        const sprintId = req.params.sprintId as string;
        const userId = req.user!.userId;

        try {
            const tasks = await this._getTasksBySprintUseCase.execute(
                projectId,
                sprintId,
                userId
            );

            logger.info("Sprint tasks fetched successfully", {
                projectId,
                sprintId,
                userId,
                totalTasks: tasks.length,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint tasks fetched successfully.",
                tasks
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : TASK_ERRORS.TASK_FETCH_FAILED;

            const status = this.getErrorStatus(message);

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to fetch sprint tasks", {
                    projectId,
                    sprintId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // COMMENT ERROR STATUS
    private getCommentErrorStatus(message: string): number {
        const notFoundErrors = [
            "Task not found.",
            "Story not found.",
            "Comment not found.",
        ];

        const forbiddenErrors = [
            "Only active project members can comment on tasks.",
            "Only active project members can view task comments.",
            "Only active project members can edit task comments.",
            "You can only edit your own comments.",
            "You can only delete your own comments.",
        ];

        const badRequestErrors = [
            "Comment content is required.",
            "Comment cannot exceed 2000 characters.",
        ];

        if (notFoundErrors.includes(message)) {
            return HTTP_STATUS.NOT_FOUND;
        }

        if (forbiddenErrors.includes(message)) {
            return HTTP_STATUS.FORBIDDEN;
        }

        if (badRequestErrors.includes(message)) {
            return HTTP_STATUS.BAD_REQUEST;
        }

        return HTTP_STATUS.INTERNAL_SERVER_ERROR;
    }

    // TASK ERROR STATUS
    private getErrorStatus(message: string): number {
        const notFoundErrors = [
            TASK_ERRORS.TASK_NOT_FOUND,
            TASK_ERRORS.STORY_NOT_FOUND,
            TASK_ERRORS.SPRINT_NOT_FOUND,
            "Sprint not found.",
            "Sprint does not belong to this project.",
        ];

        const forbiddenErrors = [
            TASK_ERRORS.ONLY_DEVELOPER_OR_SCRUM_MASTER_CAN_CREATE_TASK,
            TASK_ERRORS.TASK_ASSIGNMENT_FORBIDDEN,
            TASK_ERRORS.TASK_ASSIGNEE_INVALID,
            TASK_ERRORS.TASK_STATUS_UPDATE_FORBIDDEN,
            ERROR_MESSAGES.FORBIDDEN,
        ];

        const badRequestErrors = [
            TASK_ERRORS.STORY_ARCHIVED,
            TASK_ERRORS.STORY_NOT_ASSIGNED_TO_SPRINT,
            TASK_ERRORS.SPRINT_NOT_ACTIVE,
            TASK_ERRORS.SPRINT_PROJECT_MISMATCH,
            TASK_ERRORS.TASK_TITLE_REQUIRED,
            TASK_ERRORS.TASK_DESCRIPTION_REQUIRED,
            TASK_ERRORS.TASK_PRIORITY_INVALID,
            TASK_ERRORS.TASK_ESTIMATED_HOURS_INVALID,
            TASK_ERRORS.TASK_ALREADY_COMPLETED,
            TASK_ERRORS.TASK_STATUS_INVALID,
            TASK_ERRORS.TASK_STATUS_TRANSITION_INVALID,
            TASK_ERRORS.TASK_REVIEW_FEEDBACK_REQUIRED,
        ];

        if (notFoundErrors.includes(message as never)) {
            return HTTP_STATUS.NOT_FOUND;
        }

        if (forbiddenErrors.includes(message as never)) {
            return HTTP_STATUS.FORBIDDEN;
        }

        if (badRequestErrors.includes(message as never)) {
            return HTTP_STATUS.BAD_REQUEST;
        }

        return HTTP_STATUS.INTERNAL_SERVER_ERROR;
    }
}