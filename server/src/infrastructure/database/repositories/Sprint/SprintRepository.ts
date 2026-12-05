import { injectable } from "tsyringe";
import { BaseRepo } from "../base/BaseRepo";
import { ISprintEntity } from "../../../../domain/entities/Sprint/ISprintEntity";
import { ISprintRepository } from "../../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { SprintDocument, SprintModel } from "../../models/Sprint/SprintModel";
import { Model } from "mongoose";
import { SprintMapper } from "../../../mappers/SprintMapper";
import { SprintStatus } from "../../../../domain/enums/SprintStatus";

@injectable()
export class SprintRepository extends BaseRepo<ISprintEntity> implements ISprintRepository {
    constructor() {
        super(
            SprintModel as unknown as Model<ISprintEntity>
        )
    }

    async create(sprint: ISprintEntity): Promise<string> {
        return await super.create({
            projectId: sprint.projectId,
            name: sprint.name,
            goal: sprint.goal,
            startDate: sprint.startDate,
            endDate: sprint.endDate,
            actualStartDate: sprint.actualStartDate,
            completedAt: sprint.completedAt,
            capacity: sprint.capacity,
            status: sprint.status,
            createdBy: sprint.createdBy,
            createdAt: sprint.createdAt,
            updatedAt: sprint.updatedAt,
        });
    }


    async findById(sprintId: string): Promise<ISprintEntity | null> {
        const doc = await SprintModel.findById(
            sprintId
        ).populate('createdBy', "firstName lastName");
        if (!doc) {
            return null;
        }
        return SprintMapper.toEntity(doc as unknown as SprintDocument)
    }

    async getSprintsByProject(projectId: string): Promise<ISprintEntity[]> {

        const docs = await SprintModel.find({
            projectId
        }).populate("createdBy", "firstName lastName")
            .sort({ startDate: 1 })

        return docs.map((doc) => SprintMapper.toEntity(doc as unknown as SprintDocument))
    }
    async findOverlappingSprint(
        projectId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ISprintEntity | null> {

        const doc = await SprintModel.findOne({
            projectId,
            startDate: { $lte: endDate },
            endDate: { $gte: startDate },
        });

        if (!doc) {
            return null;
        }

        return SprintMapper.toEntity(doc as unknown as SprintDocument);
    }


    async startSprint(
        projectId: string,
        sprintId: string,
        actualStartDate: Date
    ): Promise<ISprintEntity | null> {
        const doc = await SprintModel.findOneAndUpdate(
            {
                _id: sprintId,
                projectId,
                status: SprintStatus.PLANNED,
            },
            {
                $set: {
                    status: SprintStatus.ACTIVE,
                    actualStartDate,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        return doc
            ? SprintMapper.toEntity(doc as unknown as SprintDocument)
            : null;
    }


    async completeSprint(
        projectId: string,
        sprintId: string,
        completedAt: Date
    ): Promise<ISprintEntity | null> {
        const doc = await SprintModel.findOneAndUpdate(
            {
                _id: sprintId,
                projectId,
                status: SprintStatus.ACTIVE,
            },
            {
                $set: {
                    status: SprintStatus.COMPLETED,
                    completedAt,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        return doc
            ? SprintMapper.toEntity(doc as unknown as SprintDocument)
            : null;
    }

    async findActiveSprintByProject(
    projectId: string
): Promise<ISprintEntity | null> {
    const doc = await SprintModel.findOne({
        projectId,
        status: SprintStatus.ACTIVE,
    });

    return doc
        ? SprintMapper.toEntity(doc as unknown as SprintDocument)
        : null;
}
}