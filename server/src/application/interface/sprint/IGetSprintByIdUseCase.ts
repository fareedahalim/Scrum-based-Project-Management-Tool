import { SprintResponseDTO } from "../../dtos/sprint/responseDTOs/SprintResponseDTO";

export interface IGetSprintByIdUseCase {
    execute(
        sprintId: string,
        userId: string
    ): Promise<SprintResponseDTO>;
}