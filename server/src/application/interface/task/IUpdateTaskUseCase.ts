
import { UpdateTaskDTO } from "../../dtos/task/requestDTOs/UpdateTaskDTO";
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

export interface IUpdateTaskUseCase {
    execute(
        projectId: string,
        taskId: string,
        data: UpdateTaskDTO,
        updatedBy: string
    ): Promise<ITaskEntity>;
}
