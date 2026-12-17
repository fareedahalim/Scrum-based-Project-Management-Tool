
import type { StoryProgress } from "../../utils/storyProgress";

interface StoryProgressBarProps {
    progress: StoryProgress;
    showBreakdown?: boolean;
}

export default function StoryProgressBar({
    progress,
    showBreakdown = true,
}: StoryProgressBarProps) {
    if (!progress.hasTasks) {
        return (
            <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-3">
                <p className="text-xs font-medium text-slate-500">
                    No tasks created yet.
                </p>
            </div>
        );
    }

    return (
        <div className="mt-3 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            {/* Progress heading */}
            <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-700">
                    Task Progress
                </span>

                <span className="text-sm font-bold text-indigo-600">
                    {progress.completionPercentage}%
                </span>
            </div>

            {/* Progress bar */}
            <div
                className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-label="Story task completion"
                aria-valuenow={progress.completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                    style={{
                        width: `${progress.completionPercentage}%`,
                    }}
                />
            </div>

            {/* Completed and remaining */}
            <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-emerald-700">
                    {progress.completedTasks} completed
                </span>

                <span className="text-slate-500">
                    {progress.remainingTasks} remaining
                </span>
            </div>

            {/* Task status breakdown */}
            {showBreakdown && (
                <>
                    <div className="border-t border-slate-200 pt-3">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <StatusCount
                                label="To Do"
                                count={progress.todoTasks}
                                color="text-slate-600"
                            />

                            <StatusCount
                                label="In Progress"
                                count={progress.inProgressTasks}
                                color="text-blue-600"
                            />

                            <StatusCount
                                label="In Review"
                                count={progress.reviewTasks}
                                color="text-indigo-600"
                            />

                            <StatusCount
                                label="Blocked"
                                count={progress.blockedTasks}
                                color="text-red-600"
                            />

                            <StatusCount
                                label="Done"
                                count={progress.completedTasks}
                                color="text-emerald-600"
                            />

                            <StatusCount
                                label="Total Tasks"
                                count={progress.totalTasks}
                                color="text-slate-800"
                            />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

interface StatusCountProps {
    label: string;
    count: number;
    color: string;
}

function StatusCount({
    label,
    count,
    color,
}: StatusCountProps) {
    return (
        <div className="flex flex-col gap-1">
            <span className="text-xs text-slate-500">
                {label}
            </span>

            <span className={`text-sm font-semibold ${color}`}>
                {count}
            </span>
        </div>
    );
}
