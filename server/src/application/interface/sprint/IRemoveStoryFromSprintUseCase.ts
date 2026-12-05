import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";

export interface IRemoveStoryFromSprintUseCase {
    execute(
        projectId: string,
        sprintId: string,
        storyId: string,
        userId: string,
    ): Promise<IStoryEntity>;
}