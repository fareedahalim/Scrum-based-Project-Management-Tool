
import { ISprintEntity } from "../../../entities/Sprint/ISprintEntity";

export interface ISprintRepository {
    create(sprint: ISprintEntity): Promise<string>;

    findById(sprintId: string): Promise<ISprintEntity | null>;

    getSprintsByProject(projectId: string): Promise<ISprintEntity[]>;

    findOverlappingSprint(
        projectId: string,
        startDate: Date,
        endDate: Date
    ): Promise<ISprintEntity | null>;

    startSprint(
        projectId: string,
        sprintId: string,
        actualStartDate: Date
    ): Promise<ISprintEntity | null>;

    completeSprint(
        projectId: string,
        sprintId: string,
        completedAt: Date
    ): Promise<ISprintEntity | null>;

    findActiveSprintByProject(
    projectId: string
): Promise<ISprintEntity | null>;
}
