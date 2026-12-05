import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";

export interface IGetAvailableStoriesForSprintUseCase {
    execute(
        projectId: string,
        userId: string,
    ): Promise<IStoryEntity[]>;
}