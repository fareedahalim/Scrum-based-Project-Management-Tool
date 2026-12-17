import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";

export type StoryAcceptanceDecision = "ACCEPT" | "REJECT";

export interface IUpdateStoryAcceptanceUseCase {
    execute(
        projectId: string,
        storyId: string,
        decision: StoryAcceptanceDecision,
        feedback: string | undefined,
        userId: string
    ): Promise<IStoryEntity>;
}