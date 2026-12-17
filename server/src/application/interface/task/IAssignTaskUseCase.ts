
import { AssignTaskDTO } from "../../dtos/task/requestDTOs/AssignTaskDTO";
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

export interface IAssignTaskUseCase {
    execute(
        data: AssignTaskDTO,
        assignedBy: string,
    ): Promise<ITaskEntity>;
}
