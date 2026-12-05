
import { inject, injectable } from "tsyringe";

import { IGetSprintBacklogUseCase } from "../../interface/sprint/IGetSprintBacklogUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { SprintBacklogResponseDTO } from "../../dtos/sprint/responseDTOs/SprintBacklogResponseDTO";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class GetSprintBacklogUseCase implements IGetSprintBacklogUseCase {
    constructor(
        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IStoryRepository")
        private readonly _storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        projectId: string,
        sprintId: string,
        userId: string,
    ): Promise<SprintBacklogResponseDTO> {

        // 1. Find the Sprint.
        const sprint = await this._sprintRepository.findById(sprintId);

        if (!sprint) {
            throw new AppError("Sprint not found.", 404);
        }

        // 2. Verify that the Sprint belongs to this project.
        if (sprint.projectId !== projectId) {
            throw new AppError(
                "Sprint does not belong to this project.",
                404,
            );
        }

        // 3. Check whether the user is an active project member.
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

        // 4. Retrieve Stories assigned to this Sprint.
        const stories = await this._storyRepository.getStoriesBySprint(
            projectId,
            sprintId,
        );

        // 5. Calculate total Story Points.
        const totalStoryPoints = stories.reduce(
            (total, story) => total + (story.storyPoints ?? 0),
            0,
        );

        // 6. Calculate remaining Sprint capacity.
        const remainingCapacity =
            sprint.capacity - totalStoryPoints;

        // 7. Return the Sprint Backlog response.
        return {
            sprint: {
                _id: sprint._id!,
                projectId: sprint.projectId,
                name: sprint.name,
                goal: sprint.goal,
                startDate: sprint.startDate,
                endDate: sprint.endDate,
                capacity: sprint.capacity,
                status: sprint.status,
                createdBy: sprint.createdBy,
                createdAt: sprint.createdAt,
                updatedAt: sprint.updatedAt,
            },
            stories,
            totalStoryPoints,
            remainingCapacity,
        };
    }
}
