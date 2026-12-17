import { inject, injectable } from "tsyringe";

import { IGetDeveloperTasksUseCase } from "../../interface/task/IGetDeveloperTasksUseCase";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";

import { DeveloperTaskDTO } from "../../dtos/task/responseDTOs/DeveloperTaskDTO";

@injectable()
export class GetDeveloperTasksUseCase
    implements IGetDeveloperTasksUseCase {

    constructor(
        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("ISprintRepository")
        private _sprintRepository: ISprintRepository,
    ) { }

    async execute(developerId: string): Promise<DeveloperTaskDTO[]> {

        // 1. Get all tasks assigned to this developer.
        const tasks =
            await this._taskRepository.getTasksByDeveloperAcrossProjects(
                developerId
            );

        // 2. Attach Story, Project, and Sprint information.
        const developerTasks: DeveloperTaskDTO[] = [];

        for (const task of tasks) {

            if (!task._id) {
                continue;
            }

            // Get the Story.
            const story = await this._storyRepository.findById(
                task.storyId
            );

            if (!story || story.isArchived || !story._id) {
                continue;
            }

            // Get the Project.
            const project = await this._projectRepository.findById(
                story.projectId
            );

            if (!project || !project._id) {
                continue;
            }

            // Get the Sprint, if the Story belongs to one.
            let sprint: DeveloperTaskDTO["sprint"] = null;

            if (story.sprintId) {
                const sprintEntity =
                    await this._sprintRepository.findById(story.sprintId);

                if (sprintEntity && sprintEntity._id) {
                    sprint = {
                        _id: sprintEntity._id,
                        name: sprintEntity.name,
                        startDate: sprintEntity.startDate,
                        endDate: sprintEntity.endDate,
                    };
                }
            }

            // Build the response DTO.
            developerTasks.push({
                _id: task._id,
                title: task.title,
                description: task.description,
                status: task.status,
                reviewFeedback: task.reviewFeedback,
                priority: task.priority,
                estimatedHours: task.estimatedHours,
                dueDate: task.dueDate,
                assignedTo: task.assignedTo!,
                createdAt: task.createdAt,
                updatedAt: task.updatedAt,

                story: {
                    _id: story._id,
                    key: story.key,
                    title: story.title,
                },

                project: {
                    _id: project._id,
                    name: project.name,
                    key: project.key,
                },

                sprint,
            });
        }

        return developerTasks;
    }
}