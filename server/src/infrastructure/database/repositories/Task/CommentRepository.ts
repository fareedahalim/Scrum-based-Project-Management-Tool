
import { Model } from "mongoose";

import { ICommentEntity } from "../../../../domain/entities/Task/ICommentEntity";
import { ICommentRepository } from "../../../../domain/interfaces/repositories/Task/ICommentRepository";

import { CommentModel } from "../../models/Task/CommentModel";
import { BaseRepo } from "../base/BaseRepo";
import { CommentMapper } from "../../../mappers/CommentMapper";

export class CommentRepository
    extends BaseRepo<ICommentEntity>
    implements ICommentRepository {

    constructor() {
        super(CommentModel as unknown as Model<ICommentEntity>);
    }

    // Create a new comment.
   async createComment(comment: ICommentEntity): Promise<ICommentEntity> {
    const doc = await CommentModel.create(comment);

    return CommentMapper.toEntity(doc);
}

    // Get all comments belonging to a Task.
    async findByTaskId(
        taskId: string
    ): Promise<ICommentEntity[]> {

        const docs = await CommentModel.find({ taskId }).sort({
            createdAt: 1,
            _id: 1,
        });

        return docs.map((doc) => CommentMapper.toEntity(doc));
    }

    // Find one comment by its ID.
    async findById(
        commentId: string
    ): Promise<ICommentEntity | null> {

        const doc = await CommentModel.findById(commentId);

        return doc ? CommentMapper.toEntity(doc) : null;
    }

    // Update comment content.
    async updateComment(
        commentId: string,
        content: string
    ): Promise<ICommentEntity | null> {

        const doc = await CommentModel.findByIdAndUpdate(
            commentId,
            { content },
            { new: true, runValidators: true }
        );

        return doc ? CommentMapper.toEntity(doc) : null;
    }

    // Delete a comment.
    async deleteComment(
        commentId: string
    ): Promise<boolean> {

        const deletedComment = await CommentModel.findByIdAndDelete(commentId);

        return deletedComment !== null;
    }
}
