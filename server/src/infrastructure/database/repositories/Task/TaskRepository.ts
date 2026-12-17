import { Model } from "mongoose";
import { ITaskEntity } from "../../../../domain/entities/Task/ITaskEntity";
import { ITaskRepository } from "../../../../domain/interfaces/repositories/Task/ITaskRepository";
import { TaskModel } from "../../models/Task/TaskModel";
import { BaseRepo } from "../base/BaseRepo";
import { TaskMapper } from "../../../mappers/TaskMapper ";
import { StoryModel } from "../../models/Story/StoryModel";
import { ProjectPriority } from "../../../../domain/enums/ProjectPriority";

export class TaskRepository extends BaseRepo<ITaskEntity> implements ITaskRepository {
    constructor() {
        super(TaskModel as unknown as Model<ITaskEntity>);
    }

    async createTask(task: ITaskEntity): Promise<ITaskEntity> {
        const taskId = await this.create(task);

        const createdTask = await this.findById(taskId);

        if (!createdTask) {
            throw new Error("Failed to retrieve the created task");
        }

        return createdTask;
    }


    // async findById(taskId: string): Promise<ITaskEntity | null> {

    //     const doc = await TaskModel.findById(
    //          taskId
    //     )

    //     return doc ? TaskMapper.toEntity(doc) : null
    // }

    async getTasksByStory(storyId: string): Promise<ITaskEntity[]> {
        const docs = await TaskModel.find({ storyId }).sort({
            createdAt: -1,
            _id: -1,
        });

        return docs.map((doc) => TaskMapper.toEntity(doc));
    }

    async getTasksBySprint(projectId: string, sprintId: string): Promise<ITaskEntity[]> {
        const stories = await StoryModel.find({
            projectId,
            sprintId,
            isArchived: false,
        }).select('_id').exec();

        const storyIds = stories.map((story) => story._id);

        const docs = await TaskModel.find({
            storyId: { $in: storyIds },
        }).sort({
            createdAt: -1, _id: -1
        });

        return docs.map((doc) => TaskMapper.toEntity(doc));
    }


    async getTasksByDeveloper(projectId: string, developerId: string): Promise<ITaskEntity[]> {
        const stories = await StoryModel.find({
            projectId,
            isArchived: false,
        }).select('_id').exec();

        const storyIds = stories.map((story) => story._id);

        const docs = await TaskModel.find({
            storyId: { $in: storyIds },
            assignedTo: developerId
        }).sort({
            createdAt: -1, _id: -1
        });

        return docs.map((doc) => TaskMapper.toEntity(doc));

    }

    // async getTasksByProject(projectId: string): Promise<ITaskEntity[]> {
    //     const stories = await StoryModel.find({
    //         projectId,
    //         isArchived: false,
    //     }).select("_id").exec();

    //     const storyIds = stories.map((story) => story._id);

    //     const docs = await TaskModel.find({
    //         storyId: { $in: storyIds },
    //     }).sort({
    //         createdAt: -1,
    //         _id: -1,
    //     });

    //     return docs.map((doc) => TaskMapper.toEntity(doc));
    // }

    async getTasksByProject(
    projectId: string,
    priority?: ProjectPriority
): Promise<ITaskEntity[]> {
    const stories = await StoryModel.find({
        projectId,
        isArchived: false,
    }).select("_id").exec();

    const storyIds = stories.map((story) => story._id);

    const taskFilter: Record<string, unknown> = {
        storyId: { $in: storyIds },
    };

    if (priority) {
        taskFilter.priority = priority;
    }

    const docs = await TaskModel.find(taskFilter).sort({
        createdAt: -1,
        _id: -1,
    });

    return docs.map((doc) => TaskMapper.toEntity(doc));
}

    async updateTask(
        taskId: string,
        updates: Partial<ITaskEntity>
    ): Promise<ITaskEntity | null> {
        const allowedUpdates: Partial<ITaskEntity> = {};

        if (updates.title !== undefined) allowedUpdates.title = updates.title;
        if (updates.description !== undefined) allowedUpdates.description = updates.description;
        if (updates.assignedTo !== undefined) allowedUpdates.assignedTo = updates.assignedTo;
        if (updates.status !== undefined) allowedUpdates.status = updates.status;
        if (updates.reviewFeedback !== undefined) {
            allowedUpdates.reviewFeedback = updates.reviewFeedback;
        }
        if (updates.priority !== undefined) allowedUpdates.priority = updates.priority;
        if (updates.estimatedHours !== undefined) allowedUpdates.estimatedHours = updates.estimatedHours;
        if (updates.dueDate !== undefined) {
            allowedUpdates.dueDate = updates.dueDate;
        }
        if (updates.updatedBy !== undefined) allowedUpdates.updatedBy = updates.updatedBy;

        const updatedTask = await this.update(allowedUpdates, taskId);

        return updatedTask;
    }

    async getTasksByDeveloperAcrossProjects(developerId: string): Promise<ITaskEntity[]> {


        const stories = await StoryModel.find({
            isArchived: false
        }).select("_id").exec();

        const storyIds = stories.map((story) => story._id);

        const docs = await TaskModel.find({
            storyId: { $in: storyIds },
            assignedTo: developerId
        }).sort({
            createdAt: -1,
            _id: -1
        });

        return docs.map((doc) => TaskMapper.toEntity(doc))
    }
}