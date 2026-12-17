
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

export interface IGetTasksByStoryUseCase {
    execute(storyId: string): Promise<ITaskEntity[]>;
}
