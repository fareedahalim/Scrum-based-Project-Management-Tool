import { inject, injectable } from "tsyringe";

import { IGetSprintsByProjectUseCase } from "../../interface/sprint/IGetSprintsByProjectUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { SprintResponseDTO } from "../../dtos/sprint/responseDTOs/SprintResponseDTO";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

@injectable()
export class GetSprintsByProjectUseCase
    implements IGetSprintsByProjectUseCase {

    constructor(
        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository
    ) {}

    async execute(
        projectId: string,
        userId: string
    ): Promise<SprintResponseDTO[]> {

        // 1. Check whether the user is an active member of this project.
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE
        ) {
            throw new Error(ERROR_MESSAGES.FORBIDDEN);
        }

        // 2. Retrieve Sprints belonging to this project.
        const sprints =
            await this._sprintRepository.getSprintsByProject(projectId);

        // 3. Convert Sprint entities into response DTOs.
        return sprints.map((sprint) => ({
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
        }));
    }
}