import { inject, injectable } from "tsyringe";

import { IGetTasksByProjectUseCase } from "../../interface/task/IGetTasksByProjectUseCase";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

import { AppError } from "../../../shared/errors/AppError";
import { ProjectPriority } from "../../../domain/enums/ProjectPriority";

@injectable()
export class GetTasksByProjectUseCase
    implements IGetTasksByProjectUseCase {

    constructor(
        @inject("ITaskRepository")
        private readonly _taskRepository: ITaskRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        projectId: string,
        userId: string,
        priority?: ProjectPriority
        ) {
        // 1. Check whether the user is an active Project member.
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

        // 2. Fetch all Tasks belonging to this Project.
        return await this._taskRepository.getTasksByProject(projectId, priority);
    }
}