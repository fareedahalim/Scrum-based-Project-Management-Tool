
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

export interface IGetTasksBySprintUseCase {
    execute(
        projectId: string,
        sprintId: string,
        userId: string,
    ): Promise<ITaskEntity[]>;
}
