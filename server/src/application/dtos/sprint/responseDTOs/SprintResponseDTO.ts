import { SprintStatus } from "../../../../domain/enums/SprintStatus";

export interface SprintResponseDTO {
    _id: string;
    projectId: string;
    name: string;
    goal: string;
    startDate: Date;
    endDate: Date;
    capacity: number;
    status: SprintStatus;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}