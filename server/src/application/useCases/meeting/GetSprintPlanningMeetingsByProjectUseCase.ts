import { inject, injectable } from "tsyringe";

import { IGetSprintPlanningMeetingsByProjectUseCase } from "../../interface/meeting/IGetSprintPlanningMeetingsByProjectUseCase";

import { ISprintPlanningMeetingRepository } from "../../../domain/interfaces/repositories/Meeting/ISprintPlanningMeetingRepository";

import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";

import { MeetingDTOMapper } from "../../mappers/Meeting/MeetingDTOMapper";

import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

@injectable()
export class GetSprintPlanningMeetingsByProjectUseCase
    implements IGetSprintPlanningMeetingsByProjectUseCase {

    constructor(
        @inject("ISprintPlanningMeetingRepository")
        private _meetingRepository: ISprintPlanningMeetingRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository
    ) {}

    async execute(
        projectId: string,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO[]> {

        // Check whether the user is an active member of this project.
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE
        ) {
            throw new Error(ERROR_MESSAGES.FORBIDDEN);
        }

        // Retrieve all meetings belonging to this project.
        const meetings =
            await this._meetingRepository.findByProjectId(projectId);

        // Convert meeting entities into response DTOs.
        return meetings.map((meeting) =>
            MeetingDTOMapper.toMeetingResponseDTO(meeting)
        );
    }
}