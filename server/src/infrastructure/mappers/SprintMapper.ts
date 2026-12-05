import { ISprintEntity } from "../../domain/entities/Sprint/ISprintEntity";
import { SprintDocument } from "../database/models/Sprint/SprintModel";

export class SprintMapper {
    static toEntity(doc: SprintDocument): ISprintEntity {
        const creator = doc.createdBy as any;

        return {
            _id: doc._id.toString(),
            projectId: doc.projectId.toString(),
            name: doc.name,
            goal: doc.goal,
            startDate: doc.startDate,
            endDate: doc.endDate,
            actualStartDate: doc.actualStartDate ?? null,
            completedAt: doc.completedAt ?? null,
            capacity: doc.capacity,
            status: doc.status,
            createdBy: creator?._id
                ? `${creator.firstName} ${creator.lastName}`.trim()
                : creator.toString(),
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }
}