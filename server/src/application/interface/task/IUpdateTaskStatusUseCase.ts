
import { UpdateTaskStatusDTO } from "../../dtos/task/requestDTOs/UpdateTaskStatusDTO";
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

export interface IUpdateTaskStatusUseCase {
    execute(
        projectId: string,
        taskId: string,
        data: UpdateTaskStatusDTO,
        updatedBy: string
    ): Promise<ITaskEntity>;
}
