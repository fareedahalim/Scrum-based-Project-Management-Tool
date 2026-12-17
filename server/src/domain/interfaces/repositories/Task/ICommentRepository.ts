
import { ICommentEntity } from "../../../entities/Task/ICommentEntity";

export interface ICommentRepository {
    createComment(
        comment: ICommentEntity
    ): Promise<ICommentEntity>;

    findByTaskId(
        taskId: string
    ): Promise<ICommentEntity[]>;

    findById(
        commentId: string
    ): Promise<ICommentEntity | null>;

    updateComment(
        commentId: string,
        content: string
    ): Promise<ICommentEntity | null>;

    deleteComment(
        commentId: string
    ): Promise<boolean>;
}
