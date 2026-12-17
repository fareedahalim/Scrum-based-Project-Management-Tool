import { Router } from "express";

import {
    authMiddleware,
    sprintController,
} from "../../DI/resolver";

import { ROUTES } from "../../../shared/constant/routes";
import { validateRequest } from "../../middlewares/validator";

import {
    createSprintSchema,
    getSprintsByProjectSchema,
    getSprintByIdSchema,
    getSprintBacklogSchema,
    getAvailableStoriesForSprintSchema,
    addStoryToSprintSchema,
    removeStoryFromSprintSchema,
    startSprintSchema,
    completeSprintSchema,
    getSprintReportSchema,
} from "../../validation/sprint.validation";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

const router = Router();

// Create Sprint — Scrum Master only
router.post(
    ROUTES.SPRINT.CREATE_SPRINT,
    authMiddleware.authenticate,
    validateRequest(createSprintSchema),
    authMiddleware.authorizeProjectRole(
        ProjectScrumRole.SCRUM_MASTER
    ),
    sprintController.createSprint
);

// Get Sprints by Project — Active project members
router.get(
    ROUTES.SPRINT.GET_SPRINTS_BY_PROJECT,
    authMiddleware.authenticate,
    validateRequest(getSprintsByProjectSchema),
    authMiddleware.authorizeProjectAccess,
    sprintController.getSprintsByProject
);

// Get available Stories for Sprint Backlog — Active project members
// Keep this route before GET_SPRINT_BY_ID because "available-stories"
// could otherwise be treated as the sprintId parameter.
router.get(
    ROUTES.SPRINT.GET_AVAILABLE_STORIES_FOR_SPRINT,
    authMiddleware.authenticate,
    validateRequest(getAvailableStoriesForSprintSchema),
    authMiddleware.authorizeProjectAccess,
    sprintController.getAvailableStoriesForSprint
);

// Get Sprint Backlog — Active project members
router.get(
    ROUTES.SPRINT.GET_SPRINT_BACKLOG,
    authMiddleware.authenticate,
    validateRequest(getSprintBacklogSchema),
    authMiddleware.authorizeProjectAccess,
    sprintController.getSprintBacklog
);

// Add Story to Sprint — Scrum Master only
router.post(
    ROUTES.SPRINT.ADD_STORY_TO_SPRINT,
    authMiddleware.authenticate,
    validateRequest(addStoryToSprintSchema),
    authMiddleware.authorizeProjectRole(
        ProjectScrumRole.SCRUM_MASTER
    ),
    sprintController.addStoryToSprint
);

// Remove Story from Sprint — Scrum Master only
router.delete(
    ROUTES.SPRINT.REMOVE_STORY_FROM_SPRINT,
    authMiddleware.authenticate,
    validateRequest(removeStoryFromSprintSchema),
    authMiddleware.authorizeProjectRole(
        ProjectScrumRole.SCRUM_MASTER
    ),
    sprintController.removeStoryFromSprint
);
// Start Sprint — Scrum Master only
router.patch(
    ROUTES.SPRINT.START_SPRINT,
    authMiddleware.authenticate,
    validateRequest(startSprintSchema),
    authMiddleware.authorizeProjectRole(
        ProjectScrumRole.SCRUM_MASTER
    ),
    sprintController.startSprint
);

// Complete Sprint — Scrum Master only
router.patch(
    ROUTES.SPRINT.COMPLETE_SPRINT,
    authMiddleware.authenticate,
    validateRequest(completeSprintSchema),
    authMiddleware.authorizeProjectRole(
        ProjectScrumRole.SCRUM_MASTER
    ),
    sprintController.completeSprint
);


// Get Sprint Report — Active project members
router.get(
    ROUTES.SPRINT.GET_SPRINT_REPORT,
    authMiddleware.authenticate,
    validateRequest(getSprintReportSchema),
    authMiddleware.authorizeProjectAccess,
    sprintController.getSprintReport
);
// Get Sprint by ID — Active project members
router.get(
    ROUTES.SPRINT.GET_SPRINT_BY_ID,
    authMiddleware.authenticate,
    validateRequest(getSprintByIdSchema),
    authMiddleware.authorizeProjectAccess,
    sprintController.getSprintById
);

export default router;