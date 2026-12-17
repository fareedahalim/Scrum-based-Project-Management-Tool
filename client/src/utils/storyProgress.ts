
import type { Task, TaskStatus } from "../services/Task/taskService";

export interface StoryProgress {
    totalTasks: number;
    completedTasks: number;
    todoTasks: number;
    inProgressTasks: number;
    reviewTasks: number;
    blockedTasks: number;
    remainingTasks: number;
    completionPercentage: number;
    hasTasks: boolean;
}

export const calculateStoryProgress = (
    tasks: Task[],
): StoryProgress => {
    const progress: StoryProgress = {
        totalTasks: tasks.length,
        completedTasks: 0,
        todoTasks: 0,
        inProgressTasks: 0,
        reviewTasks: 0,
        blockedTasks: 0,
        remainingTasks: 0,
        completionPercentage: 0,
        hasTasks: tasks.length > 0,
    };

    tasks.forEach((task) => {
        switch (task.status as TaskStatus) {
            case "DONE":
                progress.completedTasks++;
                break;

            case "TO DO":
                progress.todoTasks++;
                break;

            case "IN PROGRESS":
                progress.inProgressTasks++;
                break;

            case "REVIEW":
                progress.reviewTasks++;
                break;

            case "BLOCKED":
                progress.blockedTasks++;
                break;
        }
    });

    progress.remainingTasks =
        progress.totalTasks - progress.completedTasks;

    progress.completionPercentage =
        progress.totalTasks > 0
            ? Math.round(
                (progress.completedTasks / progress.totalTasks) * 100,
            )
            : 0;

    return progress;
};
