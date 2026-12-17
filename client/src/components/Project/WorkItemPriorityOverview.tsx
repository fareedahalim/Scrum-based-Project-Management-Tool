
import { useMemo, useState } from "react";
import {
    AlertTriangle,
    Layers3,
    ListTodo,
    CheckCircle2,
    Filter,
} from "lucide-react";

import { useGetAllStoriesByProject } from "../../hooks/Story/StoryHook";
import { useGetTasksByProject } from "../../hooks/Task/TaskHook";

import type {
    Story,
    StoryPriority,
} from "../../services/Story/storyService";

import type { Task } from "../../services/Task/taskService";

type WorkItemType = "ALL" | "STORIES" | "TASKS";

type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

const PRIORITIES: Priority[] = [
    "CRITICAL",
    "HIGH",
    "MEDIUM",
    "LOW",
];

interface WorkItemPriorityOverviewProps {
    projectId: string;
}

interface WorkItem {
    id: string;
    title: string;
    type: "STORY" | "TASK";
    priority: Priority;
    status: string;
}

const priorityStyles: Record<Priority, string> = {
    CRITICAL: "border-red-200 bg-red-50 text-red-700",
    HIGH: "border-orange-200 bg-orange-50 text-orange-700",
    MEDIUM: "border-yellow-200 bg-yellow-50 text-yellow-700",
    LOW: "border-green-200 bg-green-50 text-green-700",
};

const priorityDotStyles: Record<Priority, string> = {
    CRITICAL: "bg-red-500",
    HIGH: "bg-orange-500",
    MEDIUM: "bg-yellow-500",
    LOW: "bg-green-500",
};

const WorkItemPriorityOverview = ({
    projectId,
}: WorkItemPriorityOverviewProps) => {
    const [selectedType, setSelectedType] =
        useState<WorkItemType>("ALL");

    const [selectedPriority, setSelectedPriority] =
        useState<Priority | "ALL">("ALL");

    // const {
    //     data: stories = [],
    //     isLoading: storiesLoading,
    //     isError: storiesError,
    // } = useGetAllStoriesByProject(projectId);

    // const {
    //     data: tasks = [],
    //     isLoading: tasksLoading,
    //     isError: tasksError,
    // } = useGetTasksByProject(projectId);

    

    // const isLoading = storiesLoading || tasksLoading;
    // const isError = storiesError || tasksError;

    // Unfiltered data: used for total counts and priority cards.
const {
    data: stories = [],
    isLoading: storiesLoading,
    isError: storiesError,
} = useGetAllStoriesByProject(projectId);

const {
    data: tasks = [],
    isLoading: tasksLoading,
    isError: tasksError,
} = useGetTasksByProject(projectId);

// Filtered data: used for the Work Items list.
const {
    data: filteredStories = [],
    isLoading: filteredStoriesLoading,
    isError: filteredStoriesError,
} = useGetAllStoriesByProject(
    projectId,
    selectedPriority === "ALL" ? undefined : selectedPriority,
    selectedType !== "TASKS",
);

const {
    data: filteredTasks = [],
    isLoading: filteredTasksLoading,
    isError: filteredTasksError,
} = useGetTasksByProject(
    projectId,
    selectedPriority === "ALL" ? undefined : selectedPriority,
    selectedType !== "STORIES",
);

const isLoading =
    storiesLoading ||
    tasksLoading ||
    filteredStoriesLoading ||
    filteredTasksLoading;

const isError =
    storiesError ||
    tasksError ||
    filteredStoriesError ||
    filteredTasksError;

    const activeStories = useMemo(
        () => stories.filter((story: Story) => !story.isArchived),
        [stories],
    );

    const filteredActiveStories = useMemo(
    () =>
        filteredStories.filter(
            (story: Story) => !story.isArchived,
        ),
    [filteredStories],
);

    // const workItems = useMemo<WorkItem[]>(() => {
    //     const storyItems: WorkItem[] = activeStories.map(
    //         (story: Story) => ({
    //             id: story._id,
    //             title: story.title,
    //             type: "STORY",
    //             priority: story.priority as StoryPriority,
    //             status: story.status,
    //         }),
    //     );

    //     const taskItems: WorkItem[] = tasks.map(
    //         (task: Task) => ({
    //             id: task._id,
    //             title: task.title,
    //             type: "TASK",
    //             priority: task.priority as Priority,
    //             status: task.status,
    //         }),
    //     );

    //     return [...storyItems, ...taskItems];
    // }, [activeStories, tasks]);

    const workItems = useMemo<WorkItem[]>(() => {
    const storyItems: WorkItem[] = filteredActiveStories.map(
        (story: Story) => ({
            id: story._id,
            title: story.title,
            type: "STORY",
            priority: story.priority,
            status: story.status,
        }),
    );

    const taskItems: WorkItem[] = filteredTasks.map(
        (task: Task) => ({
            id: task._id,
            title: task.title,
            type: "TASK",
            priority: task.priority,
            status: task.status,
        }),
    );

    return [...storyItems, ...taskItems];
}, [filteredActiveStories, filteredTasks]);


    // const priorityCounts = useMemo(() => {
    //     return PRIORITIES.reduce(
    //         (counts, priority) => {
    //             counts[priority] = workItems.filter(
    //                 (item) => item.priority === priority,
    //             ).length;

    //             return counts;
    //         },
    //         {
    //             CRITICAL: 0,
    //             HIGH: 0,
    //             MEDIUM: 0,
    //             LOW: 0,
    //         } as Record<Priority, number>,
    //     );
    // }, [workItems]);
    const priorityCounts = useMemo(() => {
    const allItems = [
        ...activeStories,
        ...tasks,
    ];

    return PRIORITIES.reduce(
        (counts, priority) => {
            counts[priority] = allItems.filter(
                (item) => item.priority === priority,
            ).length;

            return counts;
        },
        {
            CRITICAL: 0,
            HIGH: 0,
            MEDIUM: 0,
            LOW: 0,
        } as Record<Priority, number>,
    );
}, [activeStories, tasks]);

    const storyCount = activeStories.length;
    const taskCount = tasks.length;
    const totalCount = storyCount + taskCount;

    // const filteredItems = useMemo(() => {
    //     return workItems.filter((item) => {
    //         const matchesType =
    //             selectedType === "ALL" ||
    //             (selectedType === "STORIES" &&
    //                 item.type === "STORY") ||
    //             (selectedType === "TASKS" &&
    //                 item.type === "TASK");

    //         const matchesPriority =
    //             selectedPriority === "ALL" ||
    //             item.priority === selectedPriority;

    //         return matchesType && matchesPriority;
    //     });
    // }, [workItems, selectedType, selectedPriority]);

    const filteredItems = useMemo(() => {
    return workItems.filter((item) => {
        return (
            selectedType === "ALL" ||
            (selectedType === "STORIES" &&
                item.type === "STORY") ||
            (selectedType === "TASKS" &&
                item.type === "TASK")
        );
    });
}, [workItems, selectedType]);
    const handleTypeChange = (type: WorkItemType) => {
        setSelectedType(type);
        setSelectedPriority("ALL");
    };

    if (isLoading) {
        return (
            <section className="w-full min-w-0 lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                    <p className="text-sm font-medium text-slate-500">
                        Loading work item priorities...
                    </p>
                </div>
            </section>
        );
    }

    if (isError) {
        return (
            <section className="w-full min-w-0 lg:col-span-3 rounded-2xl border border-red-200 bg-white p-6">
                <div className="flex items-center gap-2 text-red-600">
                    <AlertTriangle size={20} />
                    <p className="font-semibold">
                        Failed to load work item priorities.
                    </p>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                    Please refresh the page and try again.
                </p>
            </section>
        );
    }

    return (
        <section className="w-full min-w-0 lg:col-span-3 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
                            <Layers3 size={20} />
                        </div>

                        <h2 className="text-lg font-bold text-slate-900">
                            Work Item Priority Overview
                        </h2>
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                        Monitor the priority distribution of project
                        stories and tasks.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="rounded-xl bg-slate-50 px-4 py-2">
                        <p className="text-xs text-slate-500">
                            Total Work Items
                        </p>
                        <p className="text-xl font-bold text-slate-900">
                            {totalCount}
                        </p>
                    </div>

                    <div className="rounded-xl bg-blue-50 px-4 py-2">
                        <p className="text-xs text-blue-600">
                            Stories
                        </p>
                        <p className="text-xl font-bold text-blue-700">
                            {storyCount}
                        </p>
                    </div>

                    <div className="rounded-xl bg-purple-50 px-4 py-2">
                        <p className="text-xs text-purple-600">
                            Tasks
                        </p>
                        <p className="text-xl font-bold text-purple-700">
                            {taskCount}
                        </p>
                    </div>
                </div>
            </div>

            {/* High priority warning */}
            {(priorityCounts.CRITICAL > 0 ||
                priorityCounts.HIGH > 0) && (
                <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <AlertTriangle
                        size={20}
                        className="mt-0.5 shrink-0 text-orange-600"
                    />

                    <div>
                        <p className="font-semibold text-orange-800">
                            High-priority work needs attention
                        </p>

                        <p className="mt-1 text-sm text-orange-700">
                            There are{" "}
                            {priorityCounts.CRITICAL} critical and{" "}
                            {priorityCounts.HIGH} high-priority work
                            items in this project.
                        </p>
                    </div>
                </div>
            )}

            {/* Priority cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {PRIORITIES.map((priority) => (
                    <button
                        key={priority}
                        type="button"
                        onClick={() =>
                            setSelectedPriority(
                                selectedPriority === priority
                                    ? "ALL"
                                    : priority,
                            )
                        }
                        className={`rounded-xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                            selectedPriority === priority
                                ? "ring-2 ring-indigo-500 ring-offset-2"
                                : ""
                        } ${priorityStyles[priority]}`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold">
                                {priority}
                            </span>

                            <span
                                className={`h-3 w-3 rounded-full ${priorityDotStyles[priority]}`}
                            />
                        </div>

                        <p className="mt-3 text-3xl font-bold">
                            {priorityCounts[priority]}
                        </p>

                        <p className="mt-1 text-xs opacity-75">
                            Work items
                        </p>
                    </button>
                ))}
            </div>

            {/* Work item filters */}
            <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Filter size={17} />
                    Filter work items
                </div>

                <div className="flex flex-wrap gap-2">
                    {(
                        ["ALL", "STORIES", "TASKS"] as WorkItemType[]
                    ).map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() => handleTypeChange(type)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                                selectedType === type
                                    ? "bg-indigo-600 text-white shadow-sm"
                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                            }`}
                        >
                            {type === "ALL"
                                ? "All"
                                : type === "STORIES"
                                    ? "Stories"
                                    : "Tasks"}
                        </button>
                    ))}
                </div>
            </div>

            {/* Filtered work item list */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800">
                        Work Items
                    </h3>

                    <span className="text-xs text-slate-500">
                        {filteredItems.length} results
                    </span>
                </div>

                {filteredItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 py-10 text-center">
                        <CheckCircle2
                            size={28}
                            className="mx-auto text-slate-400"
                        />

                        <p className="mt-3 font-medium text-slate-600">
                            No work items found
                        </p>

                        <p className="mt-1 text-sm text-slate-400">
                            Try selecting another priority or filter.
                        </p>
                    </div>
                ) : (
                    <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
                        {filteredItems.map((item) => (
                            <div
                                key={`${item.type}-${item.id}`}
                                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-indigo-200 hover:bg-white sm:flex-row sm:items-center"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="rounded-lg bg-white p-2 text-slate-500 shadow-sm">
                                        {item.type === "STORY" ? (
                                            <Layers3 size={18} />
                                        ) : (
                                            <ListTodo size={18} />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-slate-800">
                                            {item.title}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {item.type === "STORY"
                                                ? "User Story"
                                                : "Task"}
                                            {" · "}
                                            {item.status}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`w-fit shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold ${priorityStyles[item.priority]}`}
                                >
                                    {item.priority}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Reset filters */}
            {(selectedPriority !== "ALL" ||
                selectedType !== "ALL") && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedType("ALL");
                            setSelectedPriority("ALL");
                        }}
                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                        Clear all filters
                    </button>
                </div>
            )}
        </section>
    );
};

export default WorkItemPriorityOverview;
