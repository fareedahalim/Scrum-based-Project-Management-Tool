
import { useMemo, useState } from "react";
import {
    DndContext,
    PointerSensor,
    closestCorners,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import {
    CalendarDays,
    Clock3,
    FolderKanban,
    GripVertical,
    LoaderCircle,
    Target,
    UserRound,
} from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";

import type { RootState } from "../../store/store";

import {
    useGetSprintsByProject,
    useGetSprintBacklog,
} from "../../hooks/Sprint/sprintHooks";

import {
    useGetTasksBySprint,
    useUpdateSprintTaskStatus,
} from "../../hooks/Task/TaskHook";

import type { Task, TaskStatus } from "../../services/Task/taskService";
import type { Project } from "../../types/projectTypes";
import type { Sprint } from "../../types/sprintTypes";

import { useGetProjects } from "../../hooks/Project/ProjectHook";
import { useGetProjectMembers } from "../../hooks/Project/ProjectMemberHook";

import TaskComments from "../../components/SprintBacklog/TaskComments";
import { calculateStoryProgress } from "../../utils/storyProgress";
import StoryProgressBar from "../../components/Story/StoryProgressBar";

const TASK_COLUMNS: TaskStatus[] = [
    "TO DO",
    "IN PROGRESS",
    "REVIEW",
    "BLOCKED",
    "DONE",
];

const STATUS_STYLES: Record<TaskStatus, string> = {
    "TO DO": "bg-slate-100 text-slate-700",
    "IN PROGRESS": "bg-blue-100 text-blue-700",
    REVIEW: "bg-amber-100 text-amber-700",
    BLOCKED: "bg-red-100 text-red-700",
    DONE: "bg-emerald-100 text-emerald-700",
};

const PRIORITY_STYLES: Record<string, string> = {
    LOW: "bg-slate-100 text-slate-600",
    MEDIUM: "bg-blue-100 text-blue-700",
    HIGH: "bg-orange-100 text-orange-700",
    CRITICAL: "bg-red-100 text-red-700",
};

const getAllowedNextStatuses = (
    status: TaskStatus,
): TaskStatus[] => {
    switch (status) {
        case "TO DO":
            return ["IN PROGRESS"];

        case "IN PROGRESS":
            return ["REVIEW", "BLOCKED"];

        case "BLOCKED":
            return ["IN PROGRESS"];

        default:
            return [];
    }
};

const formatDate = (date: string | null) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

interface TaskCardProps {
    task: Task;
    storyTitle: string;
    storyKey: string;
    assigneeName: string;
    projectId: string;
    currentUserId: string;
    members: {
        userId: string;
        firstName: string;
        lastName: string;
    }[];
    canDrag: boolean;
}

const SprintTaskCard = ({
    task,
    storyTitle,
    storyKey,
    assigneeName,
    projectId,
    currentUserId,
    members,
    canDrag,
}: TaskCardProps) => {
    const [showDetails, setShowDetails] = useState(false);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging,
    } = useDraggable({
        id: task._id,
        disabled: !canDrag,
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.4 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
                isDragging ? "z-50 shadow-lg" : ""
            }`}
        >
            <div className="mb-3 flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2">
                    {canDrag && (
                        <button
                            type="button"
                            {...listeners}
                            {...attributes}
                            className="mt-0.5 cursor-grab text-gray-400 hover:text-gray-700 active:cursor-grabbing"
                            title="Drag task"
                        >
                            <GripVertical size={18} />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setShowDetails(!showDetails)}
                        className="text-left"
                    >
                        <h3 className="break-words text-sm font-semibold text-gray-900 hover:text-blue-600">
                            {task.title}
                        </h3>
                    </button>
                </div>

                <span
                    className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold ${
                        PRIORITY_STYLES[task.priority] ??
                        "bg-gray-100 text-gray-600"
                    }`}
                >
                    {task.priority}
                </span>
            </div>

            <p className="mb-3 text-xs leading-relaxed text-gray-500">
                {storyKey} · {storyTitle}
            </p>

            <div className="space-y-2 border-t border-gray-100 pt-3">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <UserRound size={14} />
                    <span>{assigneeName}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <CalendarDays size={14} />
                    <span>{formatDate(task.dueDate)}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock3 size={14} />
                    <span>
                        {task.estimatedHours ?? "Not set"} estimated hours
                    </span>
                </div>
            </div>

            <button
                type="button"
                onClick={() => setShowDetails(!showDetails)}
                className="mt-3 w-full border-t border-gray-100 pt-3 text-left text-xs font-medium text-blue-600 hover:text-blue-800"
            >
                {showDetails ? "Hide task details" : "View task details"}
            </button>

            {showDetails && (
                <div className="mt-3 space-y-3">
                    <div>
                        <p className="mb-1 text-xs font-semibold text-gray-700">
                            Description
                        </p>
                        <p className="whitespace-pre-wrap text-xs leading-relaxed text-gray-600">
                            {task.description}
                        </p>
                    </div>

                    {task.reviewFeedback && (
                        <div className="rounded-lg bg-amber-50 p-3">
                            <p className="mb-1 text-xs font-semibold text-amber-800">
                                Scrum Master Feedback
                            </p>
                            <p className="text-xs text-amber-700">
                                {task.reviewFeedback}
                            </p>
                        </div>
                    )}

                    <div className="border-t border-gray-100 pt-3">
                        <p className="mb-2 text-xs font-semibold text-gray-700">
                            Task Comments
                        </p>

                        <TaskComments
                            projectId={projectId}
                            taskId={task._id}
                            currentUserId={currentUserId}
                            members={members}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

interface TaskColumnProps {
    status: TaskStatus;
    tasks: Task[];
    stories: {
        _id: string;
        key: string;
        title: string;
    }[];
    members: {
        userId: string;
        firstName: string;
        lastName: string;
    }[];
    projectId: string;
    currentUserId: string;
    isDeveloper: boolean;
    isSprintActive: boolean;
    isUpdating: boolean;
}

const SprintTaskColumn = ({
    status,
    tasks,
    stories,
    members,
    projectId,
    currentUserId,
    isDeveloper,
    isSprintActive,
    isUpdating,
}: TaskColumnProps) => {
    const { setNodeRef, isOver } = useDroppable({
        id: `column-${status}`,
    });

    return (
        <div
            ref={setNodeRef}
            className={`flex min-h-[350px] min-w-[270px] flex-1 flex-col rounded-xl border p-3 transition-colors ${
                isOver
                    ? "border-blue-400 bg-blue-50"
                    : "border-gray-200 bg-gray-50"
            }`}
        >
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
                    >
                        {status}
                    </span>
                </div>

                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-2 text-xs font-semibold text-gray-600">
                    {tasks.length}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-3">
                {tasks.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-gray-300 py-10 text-center">
                        <p className="text-xs text-gray-400">
                            No tasks in this column
                        </p>
                    </div>
                ) : (
                    tasks.map((task) => {
                        const story = stories.find(
                            (item) => item._id === task.storyId,
                        );

                        const assignee = members.find(
                            (member) =>
                                member.userId === task.assignedTo,
                        );

                        const isOwnTask =
                            task.assignedTo === currentUserId;

                        const canDrag =
                            isDeveloper &&
                            isSprintActive &&
                            isOwnTask &&
                            !isUpdating &&
                            getAllowedNextStatuses(task.status).length > 0;

                        return (
                            <SprintTaskCard
                                key={task._id}
                                task={task}
                                storyTitle={story?.title ?? "User story"}
                                storyKey={story?.key ?? ""}
                                assigneeName={
                                    assignee
                                        ? `${assignee.firstName} ${assignee.lastName}`
                                        : "Unassigned"
                                }
                                projectId={projectId}
                                currentUserId={currentUserId}
                                members={members}
                                canDrag={canDrag}
                            />
                        );
                    })
                )}
            </div>
        </div>
    );
};

const SprintBoardPage = () => {
    const currentUser = useSelector(
        (state: RootState) => state.auth.user,
    );

    const currentUserId =
        (currentUser as unknown as { id?: string })?.id ??
        currentUser?._id ??
        "";

    const [selectedProjectId, setSelectedProjectId] = useState("");
    const [selectedSprintId, setSelectedSprintId] = useState("");

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
    );

    const projectsQuery = useGetProjects();
    const projects = projectsQuery.data ?? [];

    const membersQuery = useGetProjectMembers(selectedProjectId);
    const members = membersQuery.data?.members ?? [];

    const currentMember = members.find(
        (member) =>
            member.userId === currentUserId &&
            member.status === "ACTIVE",
    );

    const isDeveloper =
        currentMember?.scrumRole === "DEVELOPER";

    const sprintsQuery = useGetSprintsByProject(selectedProjectId);
    const sprints = sprintsQuery.data ?? [];

    const selectedSprint = sprints.find(
        (sprint) => sprint._id === selectedSprintId,
    );

    const backlogQuery = useGetSprintBacklog(
        selectedProjectId,
        selectedSprintId,
    );

    const tasksQuery = useGetTasksBySprint(
        selectedProjectId,
        selectedSprintId,
    );

    const updateStatusMutation = useUpdateSprintTaskStatus(
        selectedProjectId,
        selectedSprintId,
    );

    const stories = backlogQuery.data?.stories ?? [];
    const tasks = tasksQuery.data ?? [];

    const projectMembers = useMemo(
        () =>
            members.map((member) => ({
                userId: member.userId,
                firstName: member.firstName,
                lastName: member.lastName,
            })),
        [members],
    );

    const groupedTasks = useMemo(() => {
        return TASK_COLUMNS.reduce(
            (groups, status) => {
                groups[status] = tasks.filter(
                    (task) => task.status === status,
                );

                return groups;
            },
            {} as Record<TaskStatus, Task[]>,
        );
    }, [tasks]);

    // Group existing sprint tasks by their Story ID.
    // This does not make another API request.
    const tasksByStory = useMemo(() => {
        const grouped = new Map<string, Task[]>();

        tasks.forEach((task) => {
            const storyId = String(task.storyId);
            const existingTasks = grouped.get(storyId);

            if (existingTasks) {
                existingTasks.push(task);
            } else {
                grouped.set(storyId, [task]);
            }
        });

        return grouped;
    }, [tasks]);

    const handleProjectChange = (projectId: string) => {
        setSelectedProjectId(projectId);
        setSelectedSprintId("");
    };

    const handleSprintChange = (sprintId: string) => {
        setSelectedSprintId(sprintId);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || !selectedSprint) return;

        const task = tasks.find(
            (item) => item._id === String(active.id),
        );

        if (!task) return;

        if (task.assignedTo !== currentUserId) {
            toast.error("You can only move your own tasks.");
            return;
        }

        if (!isDeveloper) {
            toast.error("Only Developers can move tasks.");
            return;
        }

        if (selectedSprint.status !== "ACTIVE") {
            toast.error("Tasks can only be moved in an active sprint.");
            return;
        }

        const destinationId = String(over.id);

        if (!destinationId.startsWith("column-")) {
            return;
        }

        const newStatus = destinationId.replace(
            "column-",
            "",
        ) as TaskStatus;

        if (!TASK_COLUMNS.includes(newStatus)) return;

        if (!getAllowedNextStatuses(task.status).includes(newStatus)) {
            toast.error("This task status transition is not allowed.");
            return;
        }

        updateStatusMutation.mutate(
            {
                taskId: task._id,
                payload: {
                    status: newStatus,
                },
            },
            {
                onSuccess: () => {
                    toast.success(`Task moved to ${newStatus}.`);
                },
                onError: (error) => {
                    const message =
                        (error as {
                            response?: {
                                data?: {
                                    message?: string;
                                };
                            };
                        })?.response?.data?.message ??
                        "Unable to update task status.";

                    toast.error(message);
                },
            },
        );
    };

    if (projectsQuery.isLoading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <LoaderCircle className="animate-spin text-gray-500" />
            </div>
        );
    }

    if (projectsQuery.isError) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                Unable to load projects. Please try again.
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 md:p-6">
            <div>
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                        <FolderKanban size={23} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Sprint Board
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Track and manage your sprint task progress.
                        </p>
                    </div>
                </div>
            </div>

            {/* Project and Sprint Selection */}
            <div className="grid gap-4 rounded-xl border border-gray-200 bg-white p-4 md:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Select Project
                    </label>

                    <select
                        value={selectedProjectId}
                        onChange={(event) =>
                            handleProjectChange(event.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">Choose a project</option>

                        {projects.map((project: Project) => (
                            <option
                                key={project.id}
                                value={project.id}
                            >
                                {project.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Select Sprint
                    </label>

                    <select
                        value={selectedSprintId}
                        onChange={(event) =>
                            handleSprintChange(event.target.value)
                        }
                        disabled={
                            !selectedProjectId || sprintsQuery.isLoading
                        }
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                    >
                        <option value="">Choose a sprint</option>

                        {sprints.map((sprint: Sprint) => (
                            <option
                                key={sprint._id}
                                value={sprint._id}
                            >
                                {sprint.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {!selectedProjectId && (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
                    <FolderKanban
                        size={36}
                        className="mx-auto mb-3 text-gray-400"
                    />
                    <h2 className="font-semibold text-gray-800">
                        Select a project
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Choose a project to view its sprints.
                    </p>
                </div>
            )}

            {selectedProjectId && membersQuery.isLoading && (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
                    <LoaderCircle size={18} className="animate-spin" />
                    Checking project access...
                </div>
            )}

            {selectedProjectId && membersQuery.isError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                    Unable to verify your project access. Please try again.
                </div>
            )}

            {/* Non-Developer access message.
                Story Progress is rendered separately below for all active members. */}
            {selectedProjectId &&
                !membersQuery.isLoading &&
                !membersQuery.isError &&
                (!currentMember || !isDeveloper) && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
                        <h2 className="font-semibold text-amber-900">
                            Developer access required
                        </h2>
                        <p className="mt-1 text-sm text-amber-800">
                            The task board is available only to active
                            Developers. You can still view Story Progress
                            below.
                        </p>
                    </div>
                )}

            {/* Story Progress - visible to all active project members */}
            {selectedProjectId &&
                currentMember &&
                selectedSprint &&
                selectedSprintId &&
                !tasksQuery.isLoading &&
                !backlogQuery.isLoading &&
                !tasksQuery.isError &&
                !backlogQuery.isError && (
                    <section className="rounded-xl border border-gray-200 bg-white p-5">
                        <div className="mb-5">
                            <h2 className="text-lg font-bold text-gray-900">
                                Story Progress
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Track completion of each User Story based
                                on its tasks.
                            </p>
                        </div>

                        {stories.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
                                <p className="text-sm text-gray-500">
                                    No stories are assigned to this sprint.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {stories.map((story) => {
                                    const storyTasks =
                                        tasksByStory.get(
                                            String(story._id),
                                        ) ?? [];

                                    const progress =
                                        calculateStoryProgress(storyTasks);

                                    return (
                                        <div
                                            key={story._id}
                                            className="rounded-xl border border-gray-200 p-4"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-xs font-semibold text-indigo-600">
                                                        {story.key}
                                                    </p>

                                                    <h3 className="mt-1 font-semibold text-gray-900">
                                                        {story.title}
                                                    </h3>
                                                </div>

                                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                                    {story.status}
                                                </span>
                                            </div>

                                            <StoryProgressBar
                                                progress={progress}
                                                showBreakdown={true}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                )}

            {/* Developer-only Sprint Board sections */}
            {selectedProjectId &&
                isDeveloper &&
                !selectedSprintId && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                        <Target
                            size={34}
                            className="mx-auto mb-3 text-gray-400"
                        />
                        <h2 className="font-semibold text-gray-800">
                            Select a sprint
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Choose a sprint to display its tasks.
                        </p>
                    </div>
                )}

            {selectedProjectId &&
                isDeveloper &&
                sprintsQuery.isError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                        Unable to load sprints for this project.
                    </div>
                )}

            {selectedProjectId &&
                isDeveloper &&
                selectedSprintId &&
                (tasksQuery.isLoading || backlogQuery.isLoading) && (
                    <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-500">
                        <LoaderCircle size={20} className="animate-spin" />
                        Loading sprint board...
                    </div>
                )}

            {selectedProjectId &&
                isDeveloper &&
                selectedSprintId &&
                (tasksQuery.isError || backlogQuery.isError) && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                        Unable to load sprint tasks. Please try again.
                    </div>
                )}

            {selectedProjectId &&
                isDeveloper &&
                selectedSprint &&
                selectedSprintId &&
                !tasksQuery.isLoading &&
                !backlogQuery.isLoading &&
                !tasksQuery.isError &&
                !backlogQuery.isError && (
                    <>
                        <div className="rounded-xl border border-gray-200 bg-white p-5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        {selectedSprint.name}
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {formatDate(selectedSprint.startDate)}
                                        {" — "}
                                        {formatDate(selectedSprint.endDate)}
                                    </p>
                                </div>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                        selectedSprint.status === "ACTIVE"
                                            ? "bg-emerald-100 text-emerald-700"
                                            : "bg-gray-100 text-gray-600"
                                    }`}
                                >
                                    {selectedSprint.status}
                                </span>
                            </div>

                            <div className="mt-4 rounded-lg bg-blue-50 p-4">
                                <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-blue-900">
                                    <Target size={16} />
                                    Sprint Goal
                                </div>
                                <p className="text-sm leading-relaxed text-blue-800">
                                    {selectedSprint.goal}
                                </p>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
                                <span>{tasks.length} tasks</span>
                                <span>
                                    {
                                        tasks.filter(
                                            (task) =>
                                                task.status === "DONE",
                                        ).length
                                    }{" "}
                                    completed
                                </span>
                            </div>
                        </div>

                        {selectedSprint.status !== "ACTIVE" && (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                                This sprint is not active. You can view its
                                tasks, but cannot move them on the board.
                            </div>
                        )}

                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCorners}
                            onDragEnd={handleDragEnd}
                        >
                            <div className="flex gap-4 overflow-x-auto pb-4">
                                {TASK_COLUMNS.map((status) => (
                                    <SprintTaskColumn
                                        key={status}
                                        status={status}
                                        tasks={groupedTasks[status]}
                                        stories={stories}
                                        members={projectMembers}
                                        projectId={selectedProjectId}
                                        currentUserId={currentUserId}
                                        isDeveloper={isDeveloper}
                                        isSprintActive={
                                            selectedSprint.status === "ACTIVE"
                                        }
                                        isUpdating={
                                            updateStatusMutation.isPending
                                        }
                                    />
                                ))}
                            </div>
                        </DndContext>
                    </>
                )}
        </div>
    );
};

export default SprintBoardPage;
