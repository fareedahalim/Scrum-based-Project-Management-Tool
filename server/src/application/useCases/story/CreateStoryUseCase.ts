
import { inject, injectable } from "tsyringe";

import { ICreateStoryUseCase } from "../../interface/story/ICreateStoryUseCase";

import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IEpicRepository } from "../../../domain/interfaces/repositories/Epic/IEpicRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";
import { StoryStatus } from "../../../domain/enums/StoryStatus";
import { ProjectPriority } from "../../../domain/enums/ProjectPriority";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

import { CreateStoryDTO } from "../../dtos/story/requestDTOs/CreateStoryDTO";
import { EPIC_ERRORS, PROJECT_ERRORS, STORY_ERRORS } from "../../../domain/constants/errorMessages";

@injectable()
export class CreateStoryUseCase implements ICreateStoryUseCase {
    constructor(
        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IEpicRepository")
        private _epicRepository: IEpicRepository,

        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,
    ) { }

    async execute(
        data: CreateStoryDTO,
        createdBy: string,
    ): Promise<IStoryEntity> {
        // 1. Verify that the project exists.
        const project = await this._projectRepository.findById(
            data.projectId,
        );

        if (!project) {
            throw new Error(PROJECT_ERRORS.PROJECT_NOT_FOUND);
        }

        // 2. Verify that the user is the active Product Owner.
        const membership =
            await this._projectMemberRepository.findMembership(
                data.projectId,
                createdBy,
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.PRODUCT_OWNER
        ) {
            throw new Error(
                PROJECT_ERRORS.ONLY_ASSIGNED_PRODUCT_OWNER_MANAGE_BACKLOG);
        }

        // 3. Verify that the Epic exists and belongs to this project.
        const epic = await this._epicRepository.findById(data.epicId);

        if (!epic) {
            throw new Error(EPIC_ERRORS.EPIC_NOT_FOUND);
        }

        if (epic.projectId !== data.projectId) {
            throw new Error(
                EPIC_ERRORS.EPIC_DOES_NOT_BELONG_SPECIFIED_PROJECT);
        }

        if (epic.isArchived) {
            throw new Error(
                STORY_ERRORS.STORY_ARCHIVE_FAILED);
        }

        // 4. Validate the Story fields.
        const title = data.title.trim();
        const description = data.description.trim();

        if (!title) {
            throw new Error(STORY_ERRORS.STORY_TITLE_REQUIRED);
        }

        if (!description) {
            throw new Error(STORY_ERRORS.STORY_DESCRIPTION_REQUIRED);
        }

        const priority = data.priority ?? ProjectPriority.MEDIUM;

        if (!Object.values(ProjectPriority).includes(priority)) {
            throw new Error(STORY_ERRORS.STORY_POINTS_INVALID);
        }

        const storyPoints = data.storyPoints ?? null;
        const validStoryPoints = [1, 2, 3, 5, 8, 13, 21];

        if (
            storyPoints !== null &&
            !validStoryPoints.includes(storyPoints)
        ) {
            throw new Error(
                STORY_ERRORS.STORY_POINTS_INVALID,
            );
        }

        // 5. Generate a Story key and check for duplicates.
        const key = `${project.key}-${Date.now()}`;

        const existingStory = await this._storyRepository.findByKey(
            data.projectId,
            key,
        );

        if (existingStory) {
            throw new Error(
                STORY_ERRORS.GENERATED_STORY_KEY_ALREADY_EXIST
            );
        }

        // 6. Prepare the Story entity.
        const now = new Date();

        const storyData: IStoryEntity = {
            projectId: data.projectId,
            epicId: data.epicId,
            sprintId: null,
            key,
            title,
            description,
            priority,
            storyPoints,
            status: StoryStatus.DRAFT,
            acceptanceCriteria: data.acceptanceCriteria ?? [],
            labels: data.labels ?? [],
            isArchived: false,
            archivedAt: null,
            createdBy,
            updatedBy: createdBy,
            createdAt: now,
            updatedAt: now,
        };

        // 7. Save and return the new Story.
        return await this._storyRepository.createStory(storyData);
    }
}
