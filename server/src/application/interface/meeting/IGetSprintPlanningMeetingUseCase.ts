import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

export interface IGetSprintPlanningMeetingUseCase {
    execute(
        meetingId: string,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO>;
}