
import { inject, injectable } from "tsyringe";
import { IGetCommentsByTaskUseCase } from "../../../interface/task/comment/IGetCommentsByTaskUseCase";
import { ICommentRepository } from "../../../../domain/interfaces/repositories/Task/ICommentRepository";
import { ITaskRepository } from "../../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { ICommentEntity } from "../../../../domain/entities/Task/ICommentEntity";
import { AppError } from "../../../../shared/errors/AppError";
import { ProjectMemberStatus } from "../../../../domain/enums/ProjectMemberStatus";



@injectable()
export class GetCommentsByTaskUseCase
    implements IGetCommentsByTaskUseCase {

    constructor(
        @inject("ICommentRepository")
        private _commentRepository: ICommentRepository,

        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,
    ) {}

    async execute(
        taskId: string,
        userId: string
    ): Promise<ICommentEntity[]> {

        // 1. Verify that the Task exists.
        const task = await this._taskRepository.findById(taskId);

        if (!task) {
            throw new AppError("Task not found.", 404);
        }

        // 2. Find the Story belonging to this Task.
        const story = await this._storyRepository.findById(task.storyId);

        if (!story) {
            throw new AppError("Story not found.", 404);
        }

        // 3. Verify that the user is an active Project member.
        const membership =
            await this._projectMemberRepository.findMembership(
                story.projectId,
                userId
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE
        ) {
            throw new AppError(
                "Only active project members can view task comments.",
                403
            );
        }

        // 4. Retrieve all comments for this Task.
        return await this._commentRepository.findByTaskId(taskId);
    }
}
