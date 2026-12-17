import { ITaskEntity } from "../../../entities/Task/ITaskEntity";
import { ProjectPriority } from "../../../enums/ProjectPriority";

export interface ITaskRepository {
    createTask(task: ITaskEntity): Promise<ITaskEntity>;

    findById(taskId: string): Promise<ITaskEntity | null>;

    getTasksByStory(storyId: string): Promise<ITaskEntity[]>;

    getTasksBySprint(
        projectId: string,
        sprintId: string
    ): Promise<ITaskEntity[]>;

    getTasksByDeveloper(
        projectId: string,
        developerId: string
    ): Promise<ITaskEntity[]>;

    getTasksByProject(
        projectId: string,
        priority?: ProjectPriority
    ): Promise<ITaskEntity[]>;

    updateTask(
        taskId: string,
        updates: Partial<ITaskEntity>
    ): Promise<ITaskEntity | null>;

    getTasksByDeveloperAcrossProjects(
        developerId: string
    ): Promise<ITaskEntity[]>;
}