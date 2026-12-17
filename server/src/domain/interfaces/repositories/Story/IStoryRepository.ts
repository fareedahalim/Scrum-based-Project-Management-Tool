import { IStoryEntity } from "../../../entities/Story/IStoryEntity";
import { PaginatedStories, StoryFilter } from "./StoryFilter";

export interface IStoryRepository {
    createStory(story: IStoryEntity): Promise<IStoryEntity>;

    findById(storyId: string): Promise<IStoryEntity | null>;

    findByKey(projectId: string, key: string): Promise<IStoryEntity | null>;

    getStoriesByProject(
        projectId: string,
        filters?: StoryFilter,
    ): Promise<PaginatedStories>;

    getStoriesByEpic(epicId: string, includeArchived?: boolean): Promise<IStoryEntity[]>;

    getStoriesBySprint(
        projectId: string,
        sprintId: string,
    ): Promise<IStoryEntity[]>;

    // Get unassigned, non-archived Stories from the Product Backlog.
    getAvailableStoriesForSprint(
        projectId: string,
    ): Promise<IStoryEntity[]>;

    // Assign a Story only if it is still eligible and unassigned.
    assignStoryToSprint(
        projectId: string,
        storyId: string,
        sprintId: string,
    ): Promise<IStoryEntity | null>;

    // Remove a Story only if it belongs to the specified Sprint.
    removeStoryFromSprint(
        projectId: string,
        storyId: string,
        sprintId: string,
    ): Promise<IStoryEntity | null>;

    releaseStoriesFromSprint(
        projectId: string,
        sprintId: string
    ): Promise<number>;

    updateStory(storyId: string, updates: Partial<IStoryEntity>): Promise<IStoryEntity | null>;

    updateAcceptance(
        storyId: string,
        updates: Pick<
            IStoryEntity,
            | "acceptanceStatus"
            | "acceptanceFeedback"
            | "acceptedBy"
            | "acceptedAt"
            | "updatedBy"
        >
    ): Promise<IStoryEntity | null>;

    updateAcceptanceCriterion(
    storyId: string,
    criterionId: string,
    isCompleted: boolean,
    updatedBy: string
): Promise<IStoryEntity | null>;

    archiveStory(storyId: string, archivedBy: string): Promise<IStoryEntity | null>;
}