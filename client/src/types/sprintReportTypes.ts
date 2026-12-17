export interface SprintReportResponse {
    sprint: {
        id: string;
        name: string;
        goal: string;
        startDate: string;
        endDate: string;
        actualStartDate: string | null;
        completedAt: string | null;
        status: "PLANNED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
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