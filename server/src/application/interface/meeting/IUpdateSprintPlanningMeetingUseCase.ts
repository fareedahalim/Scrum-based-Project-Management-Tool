import { UpdateSprintPlanningDTO } from "../../dtos/meeting/requestDTOs/UpdateSprintPlanningMeetingDTO";
import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

export interface IUpdateSprintPlanningMeetingUseCase {
    execute(
        meetingId: string,
        dto: UpdateSprintPlanningDTO,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO>
}