
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
    CalendarDays,
    Clock3,
    ChevronDown,
    ChevronUp,
    Search,
    FolderKanban,
} from "lucide-react";
import toast from "react-hot-toast";

import type { RootState } from "../../store/store";

import {
    useGetDeveloperTasks,
    useUpdateTaskStatus,
} from "../../hooks/Task/TaskHook";

import { useGetProjectMembers } from "../../hooks/Project/ProjectMemberHook";

import type {
    DeveloperTask,
    TaskStatus,
    TaskPriority,
} from "../../services/Task/taskService";
import TaskComments from "../../components/SprintBacklog/TaskComments";
import { useGetTasksByProject } from "../../hooks/Task/TaskHook";
import { calculateStoryProgress } from "../../utils/storyProgress";
import StoryProgressBar from "../../components/Story/StoryProgressBar";
import { isAxiosError } from "axios";

type StatusFilter = TaskStatus | "ALL";
type PriorityFilter = TaskPriority | "ALL";

const statusClasses: Record<TaskStatus, string> = {
    "TO DO": "bg-slate-100 text-slate-700",
    "IN PROGRESS": "bg-blue-100 text-blue-700",
    REVIEW: "bg-indigo-100 text-indigo-700",
    BLOCKED: "bg-red-100 text-red-700",
    DONE: "bg-emerald-100 text-emerald-700",
};

const priorityClasses: Record<TaskPriority, string> = {
    LOW: "bg-slate-100 text-slate-600",
    MEDIUM: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
};

interface DeveloperTaskCardProps {
    task: DeveloperTask;
    currentUserId: string;
}

const DeveloperTaskCard = ({
    task,
    currentUserId,
}: DeveloperTaskCardProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const {
        data: projectTasks,
        isLoading: isProgressLoading,
        isError: isProgressError,
        refetch: refetchProgress,
    } = useGetTasksByProject(task.project._id);

    const storyTasks = useMemo(
        () =>
            (projectTasks ?? []).filter(
                (projectTask) =>
                    String(projectTask.storyId) === String(task.story._id),
            ),
        [projectTasks, task.story._id],
    );

    const storyProgress = calculateStoryProgress(storyTasks);

    const { data: projectMembers } = useGetProjectMembers(
        task.project._id
    );

    const updateTaskStatusMutation = useUpdateTaskStatus(
        task.project._id,
        task.story._id
    );

    const handleStatusChange = (status: TaskStatus) => {
        updateTaskStatusMutation.mutate(
            {
                taskId: task._id,
                payload: { status },
            },
            {
                onSuccess: () => {
                    toast.success(
                        status === "IN PROGRESS"
                            ? "Task status updated successfully"
                            : status === "REVIEW"
                                ? "Task submitted for review"
                                : status === "BLOCKED"
                                    ? "Task marked as blocked"
                                    : "Task status updated successfully"
                    );
                },
                onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : "Failed to update task status";

    toast.error(message);
},
            }
        );
    };

    const isAssignedDeveloper =
        task.assignedTo === currentUserId;

    const isOverdue =
        task.dueDate !== null &&
        new Date(task.dueDate) < new Date() &&
        task.status !== "DONE";

    const renderActions = () => {
        if (!isAssignedDeveloper) return null;

        if (task.status === "TO DO") {
            return (
                <button
                    type="button"
                    disabled={updateTaskStatusMutation.isPending}
                    onClick={() => handleStatusChange("IN PROGRESS")}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                    {updateTaskStatusMutation.isPending
                        ? "Updating..."
                        : "Start Task"}
                </button>
            );
        }

        if (task.status === "IN PROGRESS") {
            return (
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={updateTaskStatusMutation.isPending}
                        onClick={() => handleStatusChange("REVIEW")}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                        Submit for Review
                    </button>

                    <button
                        type="button"
                        disabled={updateTaskStatusMutation.isPending}
                        onClick={() => handleStatusChange("BLOCKED")}
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                    >
                        Mark Blocked
                    </button>
                </div>
            );
        }

        if (task.status === "BLOCKED") {
            return (
                <button
                    type="button"
                    disabled={updateTaskStatusMutation.isPending}
                    onClick={() => handleStatusChange("IN PROGRESS")}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                    Resume Task
                </button>
            );
        }

        if (task.status === "REVIEW") {
            return (
                <p className="text-sm font-medium text-indigo-600">
                    Waiting for Scrum Master review
                </p>
            );
        }

        if (task.status === "DONE") {
            return (
                <p className="text-sm font-medium text-emerald-600">
                    Task completed
                </p>
            );
        }

        return null;
    };

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
            {/* Task heading */}
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500">
                            {task.story.key}
                        </span>

                        <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[task.status]}`}
                        >
                            {task.status}
                        </span>

                        <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityClasses[task.priority]}`}
                        >
                            {task.priority}
                        </span>
                    </div>

                    <h3 className="text-lg font-semibold text-slate-900">
                        {task.title}
                    </h3>

                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {task.description}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                    {isExpanded ? "Hide details" : "View details"}
                    {isExpanded
                        ? <ChevronUp size={16} />
                        : <ChevronDown size={16} />
                    }
                </button>
            </div>

            {/* Project and story information */}
            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <FolderKanban size={16} className="text-slate-400" />
                    <span>
                        <span className="font-medium text-slate-800">
                            {task.project.name}
                        </span>
                        {" "}({task.project.key})
                    </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span className="font-medium text-slate-800">
                        Story:
                    </span>
                    <span>{task.story.title}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock3 size={16} className="text-slate-400" />
                    <span>
                        Estimated:{" "}
                        {task.estimatedHours !== null
                            ? `${task.estimatedHours} hours`
                            : "Not set"}
                    </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <CalendarDays size={16} className="text-slate-400" />
                    <span>
                        Due:{" "}
                        {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString(
                                "en-IN",
                                {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                }
                            )
                            : "Not set"}
                    </span>

                    {isOverdue && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                            Overdue
                        </span>
                    )}
                </div>

                <div className="text-sm text-slate-600">
                    Sprint:{" "}
                    <span className="font-medium text-slate-800">
                        {task.sprint?.name ?? "Not assigned"}
                    </span>
                </div>
            </div>

            {/* Story Progress */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-3">
                    <h4 className="text-sm font-semibold text-slate-800">
                        User Story Progress
                    </h4>

                    <p className="mt-1 text-xs text-slate-500">
                        {task.story.key} · {task.story.title}
                    </p>
                </div>

                {isProgressLoading ? (
                    <p className="text-xs text-slate-500">
                        Loading story progress...
                    </p>
                ) : isProgressError ? (
                    <div className="text-xs text-red-600">
                        <p>Unable to load story progress.</p>

                        <button
                            type="button"
                            onClick={() => refetchProgress()}
                            className="mt-1 font-medium underline"
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <StoryProgressBar
                        progress={storyProgress}
                        showBreakdown={true}
                    />
                )}
            </div>
            {/* Scrum Master feedback */}
            {task.reviewFeedback && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-800">
                        Scrum Master Feedback
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-amber-700">
                        {task.reviewFeedback}
                    </p>
                </div>
            )}

            {/* Task actions */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div>
                    {renderActions()}
                </div>

                <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                    {isExpanded ? "Close details" : "Comments & details"}
                </button>
            </div>

            {/* Expanded details and comments */}
            {isExpanded && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                    <h4 className="mb-3 text-sm font-semibold text-slate-800">
                        Task details
                    </h4>

                    <p className="whitespace-pre-wrap text-sm text-slate-600">
                        {task.description}
                    </p>

                    <div className="mt-5">
                        <TaskComments
                            projectId={task.project._id}
                            taskId={task._id}
                            currentUserId={currentUserId}
                            members={projectMembers?.members ?? []}
                        />
                    </div>
                </div>
            )}
        </article>
    );
};

const MyTasksPage = () => {
    const currentUser = useSelector(
        (state: RootState) => state.auth.user
    );

    const currentUserId = currentUser?._id ?? "";

    const {
        data: tasks = [],
        isLoading,
        isError,
        refetch,
    } = useGetDeveloperTasks();

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("ALL");
    const [priorityFilter, setPriorityFilter] =
        useState<PriorityFilter>("ALL");
    const [projectFilter, setProjectFilter] =
        useState("ALL");

    const projects = useMemo(() => {
        const uniqueProjects = new Map<
            string,
            { id: string; name: string }
        >();

        tasks.forEach((task) => {
            uniqueProjects.set(task.project._id, {
                id: task.project._id,
                name: task.project.name,
            });
        });

        return Array.from(uniqueProjects.values());
    }, [tasks]);

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesSearch =
                task.title.toLowerCase().includes(
                    searchTerm.toLowerCase()
                ) ||
                task.description.toLowerCase().includes(
                    searchTerm.toLowerCase()
                );

            const matchesStatus =
                statusFilter === "ALL" ||
                task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "ALL" ||
                task.priority === priorityFilter;

            const matchesProject =
                projectFilter === "ALL" ||
                task.project._id === projectFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesProject
            );
        });
    }, [
        tasks,
        searchTerm,
        statusFilter,
        priorityFilter,
        projectFilter,
    ]);

    const statusCounts = useMemo(() => {
        return {
            total: tasks.length,
            todo: tasks.filter((task) => task.status === "TO DO").length,
            inProgress: tasks.filter(
                (task) => task.status === "IN PROGRESS"
            ).length,
            review: tasks.filter((task) => task.status === "REVIEW").length,
            blocked: tasks.filter((task) => task.status === "BLOCKED").length,
            done: tasks.filter((task) => task.status === "DONE").length,
        };
    }, [tasks]);

    if (isLoading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 w-48 rounded-lg bg-slate-200" />
                    <div className="h-28 rounded-2xl bg-slate-100" />
                    <div className="h-28 rounded-2xl bg-slate-100" />
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <p className="font-semibold text-red-700">
                        Failed to load your tasks.
                    </p>

                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full space-y-6 p-4 sm:p-6 lg:p-8">
            {/* Page heading */}
            <div>
                <p className="text-sm font-medium text-indigo-600">
                    Developer Workspace
                </p>

                <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                    My Tasks
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    View your assigned tasks, track progress, and submit completed work for review.
                </p>
            </div>

            {/* Task summary */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                    {
                        label: "Total Tasks",
                        count: statusCounts.total,
                        color: "text-slate-900",
                    },
                    {
                        label: "To Do",
                        count: statusCounts.todo,
                        color: "text-slate-600",
                    },
                    {
                        label: "In Progress",
                        count: statusCounts.inProgress,
                        color: "text-blue-600",
                    },
                    {
                        label: "In Review",
                        count: statusCounts.review,
                        color: "text-indigo-600",
                    },
                    {
                        label: "Blocked",
                        count: statusCounts.blocked,
                        color: "text-red-600",
                    },
                    {
                        label: "Completed",
                        count: statusCounts.done,
                        color: "text-emerald-600",
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                        <p className="text-xs font-medium text-slate-500">
                            {item.label}
                        </p>
                        <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                            {item.count}
                        </p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            placeholder="Search tasks..."
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(
                                event.target.value as StatusFilter
                            )
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="ALL">All Statuses</option>
                        <option value="TO DO">To Do</option>
                        <option value="IN PROGRESS">In Progress</option>
                        <option value="REVIEW">Review</option>
                        <option value="BLOCKED">Blocked</option>
                        <option value="DONE">Done</option>
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={(event) =>
                            setPriorityFilter(
                                event.target.value as PriorityFilter
                            )
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="ALL">All Priorities</option>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>

                    <select
                        value={projectFilter}
                        onChange={(event) =>
                            setProjectFilter(event.target.value)
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="ALL">All Projects</option>

                        {projects.map((project) => (
                            <option
                                key={project.id}
                                value={project.id}
                            >
                                {project.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500">
                        Showing {filteredTasks.length} of {tasks.length} tasks
                    </p>

                    <button
                        type="button"
                        onClick={() => {
                            setSearchTerm("");
                            setStatusFilter("ALL");
                            setPriorityFilter("ALL");
                            setProjectFilter("ALL");
                        }}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                        Clear filters
                    </button>
                </div>
            </div>

            {/* Task list */}
            <div className="space-y-4">
                {filteredTasks.length > 0 ? (
                    filteredTasks.map((task) => (
                        <DeveloperTaskCard
                            key={task._id}
                            task={task}
                            currentUserId={currentUserId}
                        />
                    ))
                ) : tasks.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <FolderKanban
                            size={36}
                            className="mx-auto text-slate-300"
                        />

                        <h3 className="mt-4 font-semibold text-slate-800">
                            No tasks assigned yet
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Tasks assigned to you will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                        <Search
                            size={32}
                            className="mx-auto text-slate-300"
                        />

                        <h3 className="mt-3 font-semibold text-slate-800">
                            No matching tasks
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filters.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyTasksPage;
