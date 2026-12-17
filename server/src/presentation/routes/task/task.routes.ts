import { Router } from "express";

import {
    authMiddleware,
    taskController,
} from "../../DI/resolver";

import { ROUTES } from "../../../shared/constant/routes";
import { validateRequest } from "../../middlewares/validator";

import {
    assignTaskSchema,
    createTaskSchema,
    getTasksByStorySchema,
    updateTaskSchema,
    updateTaskStatusSchema,
    createCommentSchema,
    getCommentsSchema,
    updateCommentSchema,
    deleteCommentSchema,
    getTasksByProjectSchema,
} from "../../validation/task.validation";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

const router = Router();

// ==================== TASK ROUTES ====================

// Create Task
router.post(
    ROUTES.TASK.CREATE_TASK,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectRole([
        ProjectScrumRole.DEVELOPER,
        ProjectScrumRole.SCRUM_MASTER,
    ]),
    validateRequest(createTaskSchema),
    taskController.createTask
);

// Get Tasks by Story
router.get(
    ROUTES.TASK.GET_TASKS_BY_STORY,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(getTasksByStorySchema),
    taskController.getTasksByStory
);

// Get Tasks by Sprint
router.get(
    ROUTES.TASK.GET_TASKS_BY_SPRINT,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    taskController.getTasksBySprint
);

// Get Tasks by Project
router.get(
    ROUTES.TASK.GET_TASKS_BY_PROJECT,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(getTasksByProjectSchema),
    taskController.getTasksByProject
);

// Assign Task
router.patch(
    ROUTES.TASK.ASSIGN_TASK,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectRole(ProjectScrumRole.SCRUM_MASTER),
    validateRequest(assignTaskSchema),
    taskController.assignTask
);

// Update Task details
router.patch(
    ROUTES.TASK.UPDATE_TASK,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(updateTaskSchema),
    taskController.updateTask
);

// Update Task status
router.patch(
    ROUTES.TASK.UPDATE_TASK_STATUS,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(updateTaskStatusSchema),
    taskController.updateTaskStatus
);

// ==================== COMMENT ROUTES ====================

// Create Comment
router.post(
    ROUTES.TASK.CREATE_COMMENT,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(createCommentSchema),
    taskController.createComment
);

// Get Comments by Task
router.get(
    ROUTES.TASK.GET_COMMENTS,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(getCommentsSchema),
    taskController.getCommentsByTask
);

// Get Logged-in Developer's Tasks
router.get(
    ROUTES.TASK.GET_DEVELOPER_TASKS,
    authMiddleware.authenticate,
    taskController.getDeveloperTasks
);

// Update Comment
router.patch(
    ROUTES.TASK.UPDATE_COMMENT,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(updateCommentSchema),
    taskController.updateComment
);

// Delete Comment
router.delete(
    ROUTES.TASK.DELETE_COMMENT,
    authMiddleware.authenticate,
    authMiddleware.authorizeProjectAccess,
    validateRequest(deleteCommentSchema),
    taskController.deleteComment
);

export default router;