
import { inject, injectable } from "tsyringe";
import { Response } from "express";

import { CreateSprintPlanningDTO } from "../../../application/dtos/meeting/requestDTOs/CreateSprintPlanningMeetingDTO";

import { AuthRequest } from "../../middlewares/auth/authMiddleware";

import { ICreateSprintPlanningUseCase } from "../../../application/interface/meeting/ICreateSprintPlanningMeetingUseCase";
import { IGetSprintPlanningMeetingUseCase } from "../../../application/interface/meeting/IGetSprintPlanningMeetingUseCase";

import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { ERROR_MESSAGES, MEETING_ERRORS } from "../../../domain/constants/errorMessages";
import { MESSAGES } from "../../../domain/constants/messages";

import { sendSuccess, sendError } from "../../../shared/utils/apiResponse";

@injectable()
export class SprintPlanningMeetingController {
    constructor(
        @inject("ICreateSprintPlanningUseCase")
        private readonly _createSprintPlanningUseCase: ICreateSprintPlanningUseCase,

        @inject("IGetSprintPlanningMeetingUseCase")
        private readonly _getSprintPlanningMeetingUseCase: IGetSprintPlanningMeetingUseCase,
    ) {}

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
}
