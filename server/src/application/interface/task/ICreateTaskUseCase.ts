
import { CreateTaskDTO } from "../../dtos/task/requestDTOs/CreateTaskDTO";
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

export interface ICreateTaskUseCase {
    execute(
        data: CreateTaskDTO,
        createdBy: string,
    ): Promise<ITaskEntity>;
}
