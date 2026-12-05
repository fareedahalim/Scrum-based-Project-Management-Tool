
import { IStoryEntity } from "../../../../domain/entities/Story/IStoryEntity";
import { SprintResponseDTO } from "./SprintResponseDTO";

export interface SprintBacklogResponseDTO {
    sprint: SprintResponseDTO;
    stories: IStoryEntity[];
    totalStoryPoints: number;
    remainingCapacity: number;
}
