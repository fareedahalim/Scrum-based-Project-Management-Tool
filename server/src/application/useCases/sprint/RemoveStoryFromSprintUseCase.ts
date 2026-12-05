
import { inject, injectable } from "tsyringe";

import { IRemoveStoryFromSprintUseCase } from "../../interface/sprint/IRemoveStoryFromSprintUseCase";

import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";

import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

import { AppError } from "../../../shared/errors/AppError";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

@injectable()
export class RemoveStoryFromSprintUseCase
    implements IRemoveStoryFromSprintUseCase
{
    constructor(
        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("ISprintRepository")
        private _sprintRepository: ISprintRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        projectId: string,
        sprintId: string,
        storyId: string,
        userId: string,
    ): Promise<IStoryEntity> {

        // 1. Check whether the Project exists
        const project =
            await this._projectRepository.findById(projectId);

        if (!project) {
            throw new AppError("Project not found.", 404);
        }

        // 2. Check whether the user is an active Scrum Master
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId,
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.SCRUM_MASTER
        ) {
            throw new AppError(ERROR_MESSAGES.FORBIDDEN, 403);
        }

        // 3. Find the Sprint and verify its Project
        const sprint =
            await this._sprintRepository.findById(sprintId);

        if (!sprint || sprint.projectId !== projectId) {
            throw new AppError("Sprint not found.", 404);
        }

        // 4. Only PLANNED Sprints can be modified
        if (sprint.status !== SprintStatus.PLANNED) {
            throw new AppError(
                "Stories can only be removed from a planned Sprint.",
                400,
            );
        }

        // 5. Find the Story and verify its Project
        const story =
            await this._storyRepository.findById(storyId);

        if (!story || story.projectId !== projectId) {
            throw new AppError("Story not found.", 404);
        }

        // 6. Check whether the Story is archived
        if (story.isArchived) {
            throw new AppError(
                "Archived stories cannot be removed from a Sprint.",
                400,
            );
        }

        // 7. Check whether the Story belongs to this Sprint
        if (story.sprintId !== sprintId) {
            throw new AppError(
                "This story is not assigned to this Sprint.",
                409,
            );
        }

        // 8. Remove the Story from the Sprint
        const updatedStory =
            await this._storyRepository.removeStoryFromSprint(
                projectId,
                storyId,
                sprintId,
            );

        if (!updatedStory) {
            throw new AppError(
                "Unable to remove this story. It may have changed. Please refresh and try again.",
                409,
            );
        }

        return updatedStory;
    }
}
