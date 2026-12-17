
import { inject, injectable } from "tsyringe";
import { IUpdateCommentUseCase } from "../../../interface/task/comment/IUpdateCommentUseCase";
import { ICommentRepository } from "../../../../domain/interfaces/repositories/Task/ICommentRepository";
import { ITaskRepository } from "../../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { ICommentEntity } from "../../../../domain/entities/Task/ICommentEntity";
import { AppError } from "../../../../shared/errors/AppError";
import { ProjectMemberStatus } from "../../../../domain/enums/ProjectMemberStatus";



@injectable()
export class UpdateCommentUseCase implements IUpdateCommentUseCase {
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
        content: string,
        userId: string
    ): Promise<ICommentEntity> {

        // 1. Find the Comment.
        const comment = await this._commentRepository.findById(commentId);

        if (!comment) {
            throw new AppError("Comment not found.", 404);
        }

        // 2. Only the Comment author can edit it.
        if (comment.userId !== userId) {
            throw new AppError(
                "You can only edit your own comments.",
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
                "Only active project members can edit task comments.",
                403
            );
        }

        // 6. Validate the new Comment content.
        const trimmedContent = content.trim();

        if (!trimmedContent) {
            throw new AppError("Comment content is required.", 400);
        }

        if (trimmedContent.length > 2000) {
            throw new AppError(
                "Comment cannot exceed 2000 characters.",
                400
            );
        }

        // 7. Update and return the Comment.
        const updatedComment =
            await this._commentRepository.updateComment(
                commentId,
                trimmedContent
            );

        if (!updatedComment) {
            throw new AppError("Failed to update comment.", 500);
        }

        return updatedComment;
    }
}
