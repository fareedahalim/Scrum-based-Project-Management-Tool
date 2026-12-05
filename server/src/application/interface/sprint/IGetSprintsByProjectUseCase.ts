import { SprintResponseDTO } from "../../dtos/sprint/responseDTOs/SprintResponseDTO";

export interface IGetSprintsByProjectUseCase {
    execute(
        projectId: string,
        userId: string
    ): Promise<SprintResponseDTO[]>;
}