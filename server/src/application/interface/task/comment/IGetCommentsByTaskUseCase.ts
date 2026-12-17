import { ICommentEntity } from "../../../../domain/entities/Task/ICommentEntity";


export interface IGetCommentsByTaskUseCase {
    execute(
        taskId: string,
        userId: string
    ): Promise<ICommentEntity[]>;
}
