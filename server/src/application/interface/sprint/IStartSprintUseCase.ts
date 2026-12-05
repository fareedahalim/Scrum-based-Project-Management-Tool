import { ISprintEntity } from "../../../domain/entities/Sprint/ISprintEntity";

export interface IStartSprintUseCase {
    execute(
        projectId: string,
        sprintId: string,
        userId: string
    ): Promise<ISprintEntity>;
}