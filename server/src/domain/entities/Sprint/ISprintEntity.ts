import { SprintStatus } from "../../enums/SprintStatus";

export interface ISprintEntity {
    _id?: string;
    projectId: string;
    name: string;
    goal: string;
    startDate: Date;
    endDate: Date;
    actualStartDate: Date | null;
    completedAt: Date | null;
    capacity: number;
    status: SprintStatus;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}