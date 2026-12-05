export interface CreateSprintDTO {
    projectId: string;
    name: string;
    goal: string;
    startDate: Date;
    endDate: Date;
    capacity: number;
}