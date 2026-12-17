export type SprintStatus = 
| "PLANNED"
| "ACTIVE"
| "COMPLETED"
| "CANCELLED";


export interface Sprint {
    _id: string;
    projectId: string;
    name: string;
    goal: string;
    startDate: string;
    endDate: string;
    capacity: number;
    status: SprintStatus;
    createdBy: {
    _id: string;
    firstName: string;
    lastName: string;
};
    createdAt: string;
    updatedAt: string;
}

export interface CreateSprintPayload {
    name: string;
    goal: string;
    startDate: string;
    endDate: string;
    capacity: number;
}


