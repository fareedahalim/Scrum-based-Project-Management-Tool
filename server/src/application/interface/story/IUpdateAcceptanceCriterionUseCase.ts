export interface IUpdateAcceptanceCriterionUseCase {
    execute(
        projectId: string,
        storyId: string,
        criterionId: string,
        isCompleted: boolean,
        userId: string
    ): Promise<void>;
}