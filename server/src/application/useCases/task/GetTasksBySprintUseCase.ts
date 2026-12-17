
import { inject, injectable } from "tsyringe";

import { IGetTasksBySprintUseCase } from "../../interface/task/IGetTasksBySprintUseCase";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class GetTasksBySprintUseCase
    implements IGetTasksBySprintUseCase {

    constructor(
        @inject("ITaskRepository")
        private readonly _taskRepository: ITaskRepository,

        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        projectId: string,
        sprintId: string,
        userId: string,
    ) {

        // 1. Find the Sprint.
        const sprint = await this._sprintRepository.findById(sprintId);

        if (!sprint) {
            throw new AppError("Sprint not found.", 404);
        }

        // 2. Verify that the Sprint belongs to this Project.
        if (sprint.projectId !== projectId) {
            throw new AppError(
                "Sprint does not belong to this project.",
                404,
            );
        }

        // 3. Check whether the user is an active Project member.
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

        // 4. Fetch all Tasks belonging to this Sprint.
        return await this._taskRepository.getTasksBySprint(
            projectId,
            sprintId,
        );
    }
}
