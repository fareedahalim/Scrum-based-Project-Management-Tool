import { ICommentEntity } from "../../../../domain/entities/Task/ICommentEntity";

export interface IUpdateCommentUseCase {
    execute(
        commentId: string,
        content: string,
        userId: string
    ): Promise<ICommentEntity>;
}