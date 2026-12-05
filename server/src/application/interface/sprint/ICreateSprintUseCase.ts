import { CreateSprintDTO } from "../../dtos/sprint/requestDTOs/CreateSprintDTO";
import { SprintResponseDTO } from "../../dtos/sprint/responseDTOs/SprintResponseDTO";

export interface ICreateSprintUseCase {
    execute(
        dto: CreateSprintDTO,
        userId: string
    ): Promise<SprintResponseDTO>;
}