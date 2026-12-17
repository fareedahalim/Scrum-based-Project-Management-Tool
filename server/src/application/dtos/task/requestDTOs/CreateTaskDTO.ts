
import { ProjectPriority } from "../../../../domain/enums/ProjectPriority";

export interface CreateTaskDTO {
    storyId: string;
    title: string;
    description: string;
    priority?: ProjectPriority;
    estimatedHours?: number | null;
    dueDate?: Date | string | null;
}
