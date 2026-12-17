
import { SprintStatus } from "../../../../domain/enums/SprintStatus";

export interface SprintReportResponseDTO {
    sprint: {
        id: string;
        name: string;
        goal: string;
        startDate: Date;
        endDate: Date;
        actualStartDate: Date | null;
        completedAt: Date | null;
        status: SprintStatus;
        totalStoryPoints: number;
        completedStoryPoints: number;
        remainingStoryPoints: number;
        progressPercentage: number;
    };

    stories: {
        total: number;
        completed: number;
        remaining: number;
        completionPercentage: number;
    };

    tasks: {
        total: number;
        completed: number;
        remaining: number;
        todo: number;
        inProgress: number;
        review: number;
        blocked: number;
        completionPercentage: number;
    };

    developers: {
        userId: string;
        name: string;
        profileImage?: string;
        assignedTasks: number;
        completedTasks: number;
        remainingTasks: number;
        inProgressTasks: number;
        blockedTasks: number;
        estimatedHours: number;
        completionPercentage: number;
    }[];

    observations: string[];
}
