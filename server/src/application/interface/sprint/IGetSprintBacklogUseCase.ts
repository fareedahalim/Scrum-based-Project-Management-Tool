import { SprintBacklogResponseDTO } from "../../dtos/sprint/responseDTOs/SprintBacklogResponseDTO";

export interface IGetSprintBacklogUseCase {
    execute(
        projectId: string,
        sprintId: string,
        userId: string,
    ): Promise<SprintBacklogResponseDTO>
}