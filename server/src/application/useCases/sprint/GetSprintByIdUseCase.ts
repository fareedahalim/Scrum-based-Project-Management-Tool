import { inject, injectable } from "tsyringe";

import { IGetSprintByIdUseCase } from "../../interface/sprint/IGetSprintByIdUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { SprintResponseDTO } from "../../dtos/sprint/responseDTOs/SprintResponseDTO";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class GetSprintByIdUseCase implements IGetSprintByIdUseCase {

    constructor(
        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository
    ) {}

    async execute(
        sprintId: string,
        userId: string
    ): Promise<SprintResponseDTO> {

        // 1. Find the Sprint.
        const sprint =
            await this._sprintRepository.findById(sprintId);

        if (!sprint) {
            throw new AppError("Sprint not found.", 404);
        }

        // 2. Check whether the user is an active member of the Sprint's project.
        const membership =
            await this._projectMemberRepository.findMembership(
                sprint.projectId,
                userId
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE
        ) {
            throw new AppError(ERROR_MESSAGES.FORBIDDEN, 403);
        }

        // 3. Return the Sprint response.
        return {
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
        };
    }
}