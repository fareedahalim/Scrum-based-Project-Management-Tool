
import { ProjectPriority } from "../../enums/ProjectPriority";
import { TaskStatus } from "../../enums/TaskStatus";

export interface ITaskEntity {
    _id?: string;
    storyId: string;
    title: string;
    description: string;
    assignedTo: string | null;
    status: TaskStatus;
    reviewFeedback: string | null;
    priority: ProjectPriority;
    estimatedHours: number | null;
    dueDate: Date | null;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
