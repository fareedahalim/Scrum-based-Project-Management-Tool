import { DeveloperTaskDTO } from "../../dtos/task/responseDTOs/DeveloperTaskDTO";

export interface IGetDeveloperTasksUseCase {
    execute(developerId: string): Promise<DeveloperTaskDTO[]>;
}