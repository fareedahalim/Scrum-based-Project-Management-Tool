import { inject, injectable } from "tsyringe";

import { IGetSprintPlanningMeetingUseCase } from "../../interface/meeting/IGetSprintPlanningMeetingUseCase";

import { ISprintPlanningMeetingRepository } from "../../../domain/interfaces/repositories/Meeting/ISprintPlanningMeetingRepository";

import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { MEETING_ERRORS, ERROR_MESSAGES } from "../../../domain/constants/errorMessages";


import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { MeetingDTOMapper } from "../../mappers/Meeting/MeetingDTOMapper";

@injectable()
export class GetSprintPlanningMeetingUseCase
    implements IGetSprintPlanningMeetingUseCase {

    constructor(
        @inject("ISprintPlanningMeetingRepository")
        private _meetingRepository: ISprintPlanningMeetingRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository
    ) { }

    async execute(
        meetingId: string,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO> {

        const meeting = await this._meetingRepository.findById(meetingId);

        if (!meeting) {
            throw new Error(MEETING_ERRORS.MEETING_NOT_FOUND);
        }

        const membership = await this._projectMemberRepository.findMembership(
            meeting.projectId,
            userId
        );

        if (!membership || membership.status !== ProjectMemberStatus.ACTIVE) {
            throw new Error(ERROR_MESSAGES.FORBIDDEN);
        }

        return MeetingDTOMapper.toMeetingResponseDTO(meeting);
    }
}