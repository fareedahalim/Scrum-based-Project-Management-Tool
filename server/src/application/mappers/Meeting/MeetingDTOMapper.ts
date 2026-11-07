import { ISprintPlanningMeetingEntity } from "../../../domain/entities/Meeting/ISprintPlanningMeetingEntity";

import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

export class MeetingDTOMapper {

    static toMeetingResponseDTO(
        meeting: ISprintPlanningMeetingEntity
    ): GetSprintPlanningMeetingResponseDTO {

        return {
            id: meeting._id!,
            projectId: meeting.projectId,
            title: meeting.title,
            meetingDate: meeting.meetingDate,
            meetingTime: meeting.meetingTime,
            agenda: meeting.agenda,
            meetingLink: meeting.meetingLink ?? null,
            selectedStoryIds: meeting.selectedStoryIds,
            status: meeting.status,
            createdBy: meeting.createdBy,
            createdAt: meeting.createdAt,
            updatedAt: meeting.updatedAt,
        };
    }
}