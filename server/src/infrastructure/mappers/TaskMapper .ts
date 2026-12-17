
import { ITaskEntity } from "../../domain/entities/Task/ITaskEntity";
import { TaskDocument } from "../database/models/Task/TaskModel";

export class TaskMapper {
    static toEntity(doc: TaskDocument): ITaskEntity {
        return {
            _id: doc._id.toString(),
            storyId: doc.storyId.toString(),
            title: doc.title,
            description: doc.description,
            assignedTo: doc.assignedTo
                ? doc.assignedTo.toString()
                : null,
            status: doc.status,
            reviewFeedback: doc.reviewFeedback ?? null,
            priority: doc.priority,
            estimatedHours: doc.estimatedHours ?? null,
            dueDate: doc.dueDate ?? null,
            createdBy: doc.createdBy.toString(),
            updatedBy: doc.updatedBy.toString(),
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }
}
