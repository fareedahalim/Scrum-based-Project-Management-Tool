import { TaskStatus } from "../../../../domain/enums/TaskStatus";
import { ProjectPriority } from "../../../../domain/enums/ProjectPriority";

export interface DeveloperTaskDTO {
    _id: string;
    title: string;
    description: string;
    status: TaskStatus;
    reviewFeedback: string | null;
    priority: ProjectPriority;
    estimatedHours: number | null;
    dueDate: Date | null;
    assignedTo: string;
    createdAt: Date;
    updatedAt: Date;

    story: {
        _id: string;
        key: string;
        title: string;
    };

    project: {
        _id: string;
        name: string;
        key: string;
    };

    sprint: {
        _id: string;
        name: string;
        startDate: Date;
        endDate: Date;
    } | null;
}