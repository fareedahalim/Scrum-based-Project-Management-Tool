import { inject, injectable } from "tsyringe";

import { IUpdateAcceptanceCriterionUseCase } from "../../interface/story/IUpdateAcceptanceCriterionUseCase";

import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { StoryStatus } from "../../../domain/enums/StoryStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { AppError } from "../../../shared/errors/AppError";


@injectable()
export class UpdateAcceptanceCriterionUseCase
    implements IUpdateAcceptanceCriterionUseCase {

    constructor(
        @inject("IStoryRepository")
        private storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        projectId: string,
        storyId: string,
        criterionId: string,
        isCompleted: boolean,
        userId: string
    ): Promise<void> {

        if (typeof isCompleted !== "boolean") {
            throw new AppError("Invalid acceptance criterion status.", 400);
        }

        const story = await this.storyRepository.findById(storyId);

        if (
            !story ||
            story.projectId !== projectId ||
            story.isArchived
        ) {
            throw new AppError("Story not found.", 404);
        }

        if (story.status !== StoryStatus.DONE) {
            throw new AppError(
                "Acceptance criteria can only be updated when the story is DONE.",
                400
            );
        }

        const member = await this.projectMemberRepository.findMembership(
            projectId,
            userId
        );

        if (
            !member ||
            member.scrumRole !== ProjectScrumRole.PRODUCT_OWNER
        ) {
            throw new AppError(
                "Only the active Product Owner can update acceptance criteria.",
                403
            );
        }

        const criterionExists = story.acceptanceCriteria.some(
            criterion => criterion.id === criterionId
        );

        if (!criterionExists) {
            throw new AppError("Acceptance criterion not found.", 404);
        }

        const updatedStory =
            await this.storyRepository.updateAcceptanceCriterion(
                storyId,
                criterionId,
                isCompleted,
                userId
            );

        if (!updatedStory) {
            throw new AppError(
                "Unable to update acceptance criterion.",
                500
            );
        }
    }
}