
import { inject, injectable } from "tsyringe";
import { IDeleteCommentUseCase } from "../../../interface/task/comment/IDeleteCommentUseCase";
import { ICommentRepository } from "../../../../domain/interfaces/repositories/Task/ICommentRepository";
import { ITaskRepository } from "../../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { AppError } from "../../../../shared/errors/AppError";
import { ProjectMemberStatus } from "../../../../domain/enums/ProjectMemberStatus";


@injectable()
export class DeleteCommentUseCase implements IDeleteCommentUseCase {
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
        commentId: string,
        userId: string
    ): Promise<void> {

        // 1. Find the Comment.
        const comment = await this._commentRepository.findById(commentId);

        if (!comment) {
            throw new AppError("Comment not found.", 404);
        }

        // 2. Only the Comment author can delete it.
        if (comment.userId !== userId) {
            throw new AppError(
                "You can only delete your own comments.",
                403
            );
        }

        // 3. Find the Task belonging to this Comment.
        const task = await this._taskRepository.findById(comment.taskId);

        if (!task) {
            throw new AppError("Task not found.", 404);
        }

        // 4. Find the Story belonging to this Task.
        const story = await this._storyRepository.findById(task.storyId);

        if (!story) {
            throw new AppError("Story not found.", 404);
        }

        // 5. Verify that the author is still an active Project member.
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
                "Only active project members can delete task comments.",
                403
            );
        }

        // 6. Delete the Comment.
        const deleted = await this._commentRepository.deleteComment(commentId);

        if (!deleted) {
            throw new AppError("Failed to delete comment.", 500);
        }
    }
}
