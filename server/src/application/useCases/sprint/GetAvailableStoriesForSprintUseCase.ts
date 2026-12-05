
import { inject, injectable } from "tsyringe";

import { IGetAvailableStoriesForSprintUseCase } from "../../interface/sprint/IGetAvailableStoriesForSprintUseCase";

import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";

import { AppError } from "../../../shared/errors/AppError";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

@injectable()
export class GetAvailableStoriesForSprintUseCase
    implements IGetAvailableStoriesForSprintUseCase
{
    constructor(
        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        projectId: string,
        userId: string,
    ): Promise<IStoryEntity[]> {

        // 1. Check whether the Project exists
        const project =
            await this._projectRepository.findById(projectId);

        if (!project) {
            throw new AppError("Project not found.", 404);
        }

        // 2. Check whether the user is an active Project Member
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId,
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE
        ) {
            throw new AppError(ERROR_MESSAGES.FORBIDDEN, 403);
        }

        // 3. Get eligible Product Backlog Stories
        const stories =
            await this._storyRepository.getAvailableStoriesForSprint(
                projectId,
            );

        // 4. Return only Stories with Story Points assigned
        return stories.filter(
            (story) => story.storyPoints !== null,
        );
    }
}
