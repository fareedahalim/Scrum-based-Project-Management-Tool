import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";
import { ProjectPriority } from "../../../domain/enums/ProjectPriority";

export interface IGetTasksByProjectUseCase {
    execute(
        projectId: string,
        userId: string,
        priority?: ProjectPriority
    ): Promise<ITaskEntity[]>;
}