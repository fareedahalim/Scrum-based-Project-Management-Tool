
import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Pencil } from "lucide-react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import type { RootState } from "../../store/store";

import {
    useGetTasksByProject,
    useGetTasksByStory,
    useUpdateTaskStatus,
} from "../../hooks/Task/TaskHook";

import { useGetProjectMembers } from "../../hooks/Project/ProjectMemberHook";

import type {
    Story,
    StoryPriority,
    StoryStatus,
} from "../../services/Story/storyService";

import type { Task } from "../../services/Task/taskService";

import CreateTaskModal from "../modals/Task/CreateTaskModal";
import EditTaskModal from "../modals/Task/EditTaskModal";
import TaskComments from "./TaskComments";
import { calculateStoryProgress } from "../../utils/storyProgress";
import StoryProgressBar from "../Story/StoryProgressBar";
import { isAxiosError } from "axios";

interface StoryCardProps {
    story: Story;
    canDrag: boolean;
    source: "product" | "sprint";
    projectId: string;
    canCreateTask: boolean;
}

const priorityClasses: Record<StoryPriority, string> = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
};

const statusClasses: Record<StoryStatus, string> = {
    DRAFT: "border border-amber-200 bg-amber-50 text-amber-800",
    READY: "border border-emerald-200 bg-emerald-50 text-emerald-800",
    DONE: "border border-blue-200 bg-blue-50 text-blue-800",
};

export default function StoryCard({
    story,
    canDrag,
    source,
    projectId,
    canCreateTask,
}: StoryCardProps) {
    const currentUser = useSelector(
        (state: RootState) => state.auth.user
    );

    const currentUserId = currentUser
        ? "id" in currentUser
            ? String(currentUser.id)
            : "_id" in currentUser
                ? String(currentUser._id)
                : ""
        : "";

    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [feedbackTaskId, setFeedbackTaskId] = useState<string | null>(null);
    const [reviewFeedback, setReviewFeedback] = useState("");

    const updateTaskStatusMutation = useUpdateTaskStatus(
        projectId,
        story._id
    );

    const {
        data: tasks,
        isLoading: isTasksLoading,
        isError: isTasksError,
    } = useGetTasksByStory(projectId, story._id);

    const {
        data: projectTasks,
        isLoading: isProjectTasksLoading,
    } = useGetTasksByProject(projectId);

    const storyTasksForProgress = (projectTasks ?? []).filter(
        (task) => task.storyId === story._id
    );

    const storyProgress = calculateStoryProgress(storyTasksForProgress);

    const { data: projectMembers } = useGetProjectMembers(projectId);

    const currentMember = projectMembers?.members.find(
        (member) =>
            member.userId === currentUserId &&
            member.status === "ACTIVE"
    );

    const isScrumMaster =
        currentMember?.scrumRole === "SCRUM_MASTER";

    const isDeveloper =
        currentMember?.scrumRole === "DEVELOPER";

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging,
    } = useDraggable({
        id: story._id,
        disabled: !canDrag,
        data: {
            story,
            source,
        },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
    };

    const handleTaskStatusChange = (
        taskId: string,
        status: "IN PROGRESS" | "REVIEW" | "BLOCKED" | "DONE",
        feedback?: string
    ) => {
        updateTaskStatusMutation.mutate(
            {
                taskId,
                payload: {
                    status,
                    ...(feedback ? { feedback } : {}),
                },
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
                                    : "Task approved successfully"
                    );

                    if (status === "IN PROGRESS" && feedback) {
                        setFeedbackTaskId(null);
                        setReviewFeedback("");
                    }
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

    const canEditTask = (task: Task) => {
        if (task.status === "DONE") {
            return false;
        }

        if (isScrumMaster) {
            return true;
        }

        return isDeveloper && task.assignedTo === currentUserId;
    };

    const renderTaskActions = (task: Task) => {
        const isAssignedDeveloper =
            isDeveloper && task.assignedTo === currentUserId;

        // Developer: Start task
        if (isAssignedDeveloper && task.status === "TO DO") {
            return (
                <button
                    type="button"
                    disabled={updateTaskStatusMutation.isPending}
                    onClick={() =>
                        handleTaskStatusChange(task._id, "IN PROGRESS")
                    }
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    Start Task
                </button>
            );
        }

        // Developer: Submit task for review
        if (isAssignedDeveloper && task.status === "IN PROGRESS") {
            return (
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        disabled={updateTaskStatusMutation.isPending}
                        onClick={() =>
                            handleTaskStatusChange(task._id, "REVIEW")
                        }
                        className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        Submit for Review
                    </button>

                    <button
                        type="button"
                        disabled={updateTaskStatusMutation.isPending}
                        onClick={() =>
                            handleTaskStatusChange(task._id, "BLOCKED")
                        }
                        className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        Mark Blocked
                    </button>
                </div>
            );
        }

        // Developer: Resume a blocked task
        if (isAssignedDeveloper && task.status === "BLOCKED") {
            return (
                <button
                    type="button"
                    disabled={updateTaskStatusMutation.isPending}
                    onClick={() =>
                        handleTaskStatusChange(task._id, "IN PROGRESS")
                    }
                    className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    Resume Task
                </button>
            );
        }

        // Scrum Master: Review submitted task
        if (isScrumMaster && task.status === "REVIEW") {
            return (
                <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            disabled={updateTaskStatusMutation.isPending}
                            onClick={() =>
                                handleTaskStatusChange(task._id, "DONE")
                            }
                            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                            Approve
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setFeedbackTaskId(task._id);
                                setReviewFeedback("");
                            }}
                            className="rounded-md bg-orange-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-700"
                        >
                            Request Changes
                        </button>
                    </div>

                    {feedbackTaskId === task._id && (
                        <div className="space-y-2">
                            <textarea
                                value={reviewFeedback}
                                onChange={(event) =>
                                    setReviewFeedback(event.target.value)
                                }
                                placeholder="Explain what changes are required..."
                                rows={3}
                                className="w-full rounded-lg border border-slate-300 p-2 text-sm outline-none focus:border-indigo-500"
                            />

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={
                                        updateTaskStatusMutation.isPending ||
                                        !reviewFeedback.trim()
                                    }
                                    onClick={() =>
                                        handleTaskStatusChange(
                                            task._id,
                                            "IN PROGRESS",
                                            reviewFeedback
                                        )
                                    }
                                    className="rounded-md bg-orange-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-orange-700 disabled:opacity-50"
                                >
                                    Submit Feedback
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setFeedbackTaskId(null);
                                        setReviewFeedback("");
                                    }}
                                    className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        return null;
    };
    console.log("STORY CARD DEBUG:", {
        storyTitle: story.title,
        source,
        canCreateTask,
        currentUserId,
        currentMember,
        isScrumMaster,
        isDeveloper,
    });
    return (
        <>
            <div
                ref={setNodeRef}
                style={style}
                className="rounded-lg border border-slate-200 bg-white p-3 transition hover:border-slate-300 hover:shadow-sm"
            >
                <div className="flex items-start gap-2">
                    <button
                        type="button"
                        disabled={!canDrag}
                        {...attributes}
                        {...listeners}
                        aria-label={`Drag story ${story.key}`}
                        className="mt-1 cursor-grab text-slate-400 hover:text-slate-700 active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <GripVertical size={18} />
                    </button>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-slate-500">
                                {story.key}
                            </span>

                            <span
                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses[story.status]}`}
                            >
                                {story.status}
                            </span>

                            <span
                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityClasses[story.priority]}`}
                            >
                                {story.priority}
                            </span>
                        </div>

                        <h3 className="mt-2 font-medium text-slate-900">
                            {story.title}
                        </h3>

                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                            {story.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                                {story.storyPoints ?? "Not estimated"}{" "}
                                {story.storyPoints === 1
                                    ? "point"
                                    : typeof story.storyPoints === "number"
                                        ? "points"
                                        : ""}
                            </span>

                            <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                                {story.acceptanceCriteria.length} acceptance{" "}
                                {story.acceptanceCriteria.length === 1
                                    ? "criterion"
                                    : "criteria"}
                            </span>

                            {story.labels.map((label) => (
                                <span
                                    key={label}
                                    className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600"
                                >
                                    {label}
                                </span>
                            ))}
                        </div>
                        {/* Story Task Progress */}
                        {isProjectTasksLoading ? (
                            <p className="mt-3 text-xs text-slate-500">
                                Loading story progress...
                            </p>
                        ) : (
                            <StoryProgressBar
                                progress={storyProgress}
                                showBreakdown={true}
                            />
                        )}
                        {source === "sprint" && (
                            <div className="mt-4 border-t border-slate-100 pt-3">
                                <div className="mb-3 flex items-center justify-between">
                                    <h4 className="text-sm font-semibold text-slate-700">
                                        Tasks ({tasks?.length ?? 0})
                                    </h4>

                                    {canCreateTask && (
                                        <button
                                            type="button"
                                            onClick={() => setIsTaskModalOpen(true)}
                                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-indigo-700"
                                        >
                                            <Plus size={15} />
                                            Create Task
                                        </button>
                                    )}
                                </div>

                                {isTasksLoading ? (
                                    <p className="text-xs text-slate-500">
                                        Loading tasks...
                                    </p>
                                ) : isTasksError ? (
                                    <p className="text-xs text-red-500">
                                        Failed to load tasks.
                                    </p>
                                ) : tasks && tasks.length > 0 ? (
                                    <div className="space-y-3">
                                        {tasks.map((task) => {
                                            const assignedDeveloper =
                                                projectMembers?.members.find(
                                                    (member) =>
                                                        member.userId === task.assignedTo
                                                );

                                            return (
                                                <div key={task._id}>
                                                    {/* Task card */}
                                                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <p className="text-sm font-medium text-slate-800">
                                                                {task.title}
                                                            </p>

                                                            <div className="flex items-center gap-2">
                                                                <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                                                                    {task.status}
                                                                </span>

                                                                {canEditTask(task) && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setEditingTask(task)
                                                                        }
                                                                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                                                    >
                                                                        <Pencil size={13} />
                                                                        Edit
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {task.description}
                                                        </p>

                                                        {task.reviewFeedback && (
                                                            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                                                                <p className="text-xs font-semibold text-amber-800">
                                                                    Scrum Master Feedback
                                                                </p>

                                                                <p className="mt-1 text-sm text-amber-700">
                                                                    {task.reviewFeedback}
                                                                </p>
                                                            </div>
                                                        )}

                                                        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                                                            <span>
                                                                Priority: {task.priority}
                                                            </span>

                                                            <span>
                                                                Estimated:{" "}
                                                                {task.estimatedHours ?? "Not set"}{" "}
                                                                {task.estimatedHours !== null
                                                                    ? "hours"
                                                                    : ""}
                                                            </span>

                                                            <span>
                                                                Assigned to:{" "}
                                                                {assignedDeveloper
                                                                    ? `${assignedDeveloper.firstName} ${assignedDeveloper.lastName}`
                                                                    : "Unassigned"}
                                                            </span>
                                                        </div>

                                                        <div className="mt-3">
                                                            {renderTaskActions(task)}
                                                        </div>
                                                    </div>

                                                    {/* Comments for this task */}
                                                    <TaskComments
                                                        projectId={projectId}
                                                        taskId={task._id}
                                                        currentUserId={currentUserId ?? ""}
                                                        members={projectMembers?.members ?? []}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="rounded-lg bg-slate-50 p-3 text-center text-xs text-slate-500">
                                        No tasks created for this story yet.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {isTaskModalOpen && (
                <CreateTaskModal
                    isOpen={isTaskModalOpen}
                    onClose={() => setIsTaskModalOpen(false)}
                    projectId={projectId}
                    story={story}
                />
            )}

            {editingTask && (
                <EditTaskModal
                    isOpen={Boolean(editingTask)}
                    onClose={() => setEditingTask(null)}
                    projectId={projectId}
                    storyId={story._id}
                    task={editingTask}
                />
            )}
        </>
    );
}
