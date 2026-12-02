import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

export interface ICancelSprintPlanningMeetingUseCase {
    execute(
        meetingId: string,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO>;
}