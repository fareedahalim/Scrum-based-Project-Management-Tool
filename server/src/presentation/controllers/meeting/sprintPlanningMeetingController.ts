
import { inject, injectable } from "tsyringe";
import { Response } from "express";

import { CreateSprintPlanningDTO } from "../../../application/dtos/meeting/requestDTOs/CreateSprintPlanningMeetingDTO";

import { AuthRequest } from "../../middlewares/auth/authMiddleware";

import { ICreateSprintPlanningUseCase } from "../../../application/interface/meeting/ICreateSprintPlanningMeetingUseCase";
import { IGetSprintPlanningMeetingUseCase } from "../../../application/interface/meeting/IGetSprintPlanningMeetingUseCase";

import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { ERROR_MESSAGES, MEETING_ERRORS, PROJECT_ERRORS, STORY_ERRORS } from "../../../domain/constants/errorMessages";
import { MESSAGES } from "../../../domain/constants/messages";

import { sendSuccess, sendError } from "../../../shared/utils/apiResponse";
import { UpdateSprintPlanningDTO } from "../../../application/dtos/meeting/requestDTOs/UpdateSprintPlanningMeetingDTO";
import { IUpdateSprintPlanningMeetingUseCase } from "../../../application/interface/meeting/IUpdateSprintPlanningMeetingUseCase";
import { ICancelSprintPlanningMeetingUseCase } from "../../../application/interface/meeting/ICancelSprintPlanningMeetingUseCase";
import { IGetSprintPlanningMeetingsByProjectUseCase } from "../../../application/interface/meeting/IGetSprintPlanningMeetingsByProjectUseCase";

@injectable()
export class SprintPlanningMeetingController {
    constructor(
        @inject("ICreateSprintPlanningUseCase")
        private readonly _createSprintPlanningUseCase: ICreateSprintPlanningUseCase,

        @inject("IGetSprintPlanningMeetingUseCase")
        private readonly _getSprintPlanningMeetingUseCase: IGetSprintPlanningMeetingUseCase,

        @inject("IUpdateSprintPlanningMeetingUseCase")
        private readonly _updateSprintPlanningMeetingUseCase: IUpdateSprintPlanningMeetingUseCase,

        @inject("ICancelSprintPlanningMeetingUseCase")
        private _cancelSprintPlanningMeetingUseCase: ICancelSprintPlanningMeetingUseCase,

        @inject("IGetSprintPlanningMeetingsByProjectUseCase")
        private readonly _getSprintPlanningMeetingsByProjectUseCase: IGetSprintPlanningMeetingsByProjectUseCase,
    ) { }

    createMeeting = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;

            const dto: CreateSprintPlanningDTO = {
                ...req.body,
                projectId,
            };

            const createdBy = req.user!.userId;

            const meetingId = await this._createSprintPlanningUseCase.execute(
                dto,
                createdBy
            );

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                MESSAGES.MEETING.SPRINT_PLANNING_MEETING_SCHEDULED_SUCCESSFULLY,
                { meetingId }
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === MEETING_ERRORS.SCRUM_MASTER_CAN_SCHEDULE_MEETING) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (message === MEETING_ERRORS.SELECT_AT_LEAST_ONE) {
                status = HTTP_STATUS.BAD_REQUEST;
            }

            sendError(res, status, message);
        }
    };

    // Get Sprint Planning Meeting by ID
    getMeetingById = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const meetingId = req.params.meetingId as string;
            const userId = req.user!.userId;

            const meeting = await this._getSprintPlanningMeetingUseCase.execute(
                meetingId,
                userId
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint planning meeting fetched successfully.",
                meeting
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === MEETING_ERRORS.MEETING_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            }

            sendError(res, status, message);
        }
    };

    updateMeeting = async (
        req: AuthRequest, res: Response
    ): Promise<void> => {

        try {
            const meetingId = req.params.meetingId as string;
            const userId = req.user!.userId;
            const dto: UpdateSprintPlanningDTO = {
                title: req.body.title,
                meetingDate: req.body.meetingDate,
                meetingTime: req.body.meetingTime,
                agenda: req.body.agenda,
                meetingLink: req.body.meetingLink,
                selectedStoryIds: req.body.selectedStoryIds,
            }

            const updatedMeeting = await this._updateSprintPlanningMeetingUseCase.execute(
                meetingId,
                dto,
                userId
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.MEETING.SPRINT_PLANNING_MEETING_UPDATED_SUCCESSFULLY,
                updatedMeeting
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === MEETING_ERRORS.MEETING_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (
                message === MEETING_ERRORS.SCHEDULED_MEETING_ONLY_UPDATED
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            } else if (
                message === MEETING_ERRORS.SCRUM_MASTER_CAN_SCHEDULE_MEETING ||
                message === ERROR_MESSAGES.FORBIDDEN
            ) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message === MEETING_ERRORS.SELECT_AT_LEAST_ONE ||
                message === STORY_ERRORS.SELECTED_STORY_NOT_BELONGS_TO_PROJECT ||
                message === STORY_ERRORS.ONLY_ACTIVE_READY_STORY_SELECTED
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            } else if (message === PROJECT_ERRORS.PROJECT_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            }

            sendError(res, status, message);
        }

    }


    // Get all Sprint Planning Meetings by Project ID
    getMeetingsByProjectId = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const userId = req.user!.userId;

            const meetings =
                await this._getSprintPlanningMeetingsByProjectUseCase.execute(
                    projectId,
                    userId
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                "Sprint planning meetings fetched successfully.",
                meetings
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === ERROR_MESSAGES.FORBIDDEN) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (message === PROJECT_ERRORS.PROJECT_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            }

            sendError(res, status, message);
        }
    };


    cancelMeeting = async (req: AuthRequest, res: Response): Promise<void> => {

        try {
            const { meetingId } = req.params;
            const userId = req.user!.userId;

            const cancelledMeeting = await this._cancelSprintPlanningMeetingUseCase.execute(
                meetingId as string, userId
            );

            return sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.MEETING.SPRINT_PLANNING_MEETING_CANCELLED_SUCCESSFULLY,
                cancelledMeeting
            )
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : ERROR_MESSAGES.INTERNAL_SERVER_ERROR;

            let status = HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (message === MEETING_ERRORS.MEETING_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            } else if (
                message === MEETING_ERRORS.ONLY_SCHEDULED_MEETINGS_CAN_BE_CANCELLED) {
                status = HTTP_STATUS.BAD_REQUEST;
            } else if (
                message === MEETING_ERRORS.SCRUM_MASTER_CAN_SCHEDULE_MEETING ||
                message === ERROR_MESSAGES.FORBIDDEN
            ) {
                status = HTTP_STATUS.FORBIDDEN;
            } else if (
                message === MEETING_ERRORS.SELECT_AT_LEAST_ONE ||
                message === STORY_ERRORS.SELECTED_STORY_NOT_BELONGS_TO_PROJECT ||
                message === STORY_ERRORS.ONLY_ACTIVE_READY_STORY_SELECTED
            ) {
                status = HTTP_STATUS.BAD_REQUEST;
            } else if (message === PROJECT_ERRORS.PROJECT_NOT_FOUND) {
                status = HTTP_STATUS.NOT_FOUND;
            }

            sendError(res, status, message);
        }

    }
}
