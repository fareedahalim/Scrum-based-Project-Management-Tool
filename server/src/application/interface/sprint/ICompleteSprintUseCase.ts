import { ISprintEntity } from "../../../domain/entities/Sprint/ISprintEntity";

export interface ICompleteSprintUseCase {
    execute(
        projectId: string,
        sprintId: string,
        userId: string
    ): Promise<ISprintEntity>;
}