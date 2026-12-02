import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

export interface IGetSprintPlanningMeetingsByProjectUseCase {
    execute(
        projectId: string,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO[]>;
}