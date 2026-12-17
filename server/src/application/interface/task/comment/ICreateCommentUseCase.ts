import { ICommentEntity } from "../../../../domain/entities/Task/ICommentEntity";


export interface ICreateCommentUseCase {
    execute(
        taskId: string,
        content: string,
        userId: string
    ): Promise<ICommentEntity>;
}
