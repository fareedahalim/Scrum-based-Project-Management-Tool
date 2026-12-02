import { Router } from "express";

import {
    authMiddleware,
    sprintPlanningMeetingController,
} from "../../DI/resolver";

import { ROUTES } from "../../../shared/constant/routes";
import { validateRequest } from "../../middlewares/validator";

import { cancelSprintPlanningMeetingSchema, createSprintPlanningMeetingSchema, updateSprintPlanningMeetingSchema } from "../../validation/meeting.validation";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

const router = Router();

// Schedule Sprint Planning Meeting — Scrum Master only

router.post(
    ROUTES.MEETING.CREATE_SPRINT_PLANNING_MEETING,
    authMiddleware.authenticate,
    validateRequest(createSprintPlanningMeetingSchema),
    authMiddleware.authorizeProjectRole(
        ProjectScrumRole.SCRUM_MASTER
    ),
    sprintPlanningMeetingController.createMeeting
);

// Get Sprint Planning Meeting by ID

router.get(
    ROUTES.MEETING.GET_MEETING_BY_ID,
    authMiddleware.authenticate,
    sprintPlanningMeetingController.getMeetingById
);


router.get(
    ROUTES.MEETING.GET_MEETINGS_BY_PROJECT,
    authMiddleware.authenticate,
    sprintPlanningMeetingController.getMeetingsByProjectId
);

router.patch(
    ROUTES.MEETING.UPDATE_SPRINT_PLANNING_MEETING,
    authMiddleware.authenticate,
    validateRequest(updateSprintPlanningMeetingSchema),
    sprintPlanningMeetingController.updateMeeting
);

router.patch(
    ROUTES.MEETING.CANCEL_SPRINT_PLANNING_MEETING,
    authMiddleware.authenticate,
    validateRequest(cancelSprintPlanningMeetingSchema),
    sprintPlanningMeetingController.cancelMeeting
);

export default router;