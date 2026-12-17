import { TaskStatus } from "../../../../domain/enums/TaskStatus";

export interface UpdateTaskStatusDTO {
    status: TaskStatus;
    feedback?: string;
}