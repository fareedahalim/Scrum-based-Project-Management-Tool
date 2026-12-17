
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    BarChart3,
    CalendarDays,
    CheckCircle2,
    CircleAlert,
    ListTodo,
    Target,
    Users,
    Zap,
} from "lucide-react";

import type { ElementType } from "react";

import { useGetSprintReport } from "../../hooks/Sprint/sprintHooks";

const formatDate = (date?: string | null) => {
    if (!date) return "Not recorded";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not recorded";

    return parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case "ACTIVE":
            return "bg-emerald-50 text-emerald-700";
        case "COMPLETED":
            return "bg-blue-50 text-blue-700";
        case "PLANNED":
            return "bg-amber-50 text-amber-700";
        case "CANCELLED":
            return "bg-red-50 text-red-700";
        default:
            return "bg-slate-100 text-slate-600";
    }
};

const ProgressBar = ({
    value,
    color = "bg-indigo-600",
}: {
    value: number;
    color?: string;
}) => (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
            className={`h-full rounded-full transition-all duration-500 ${color}`}
            style={{
                width: `${Math.min(100, Math.max(0, value))}%`,
            }}
        />
    </div>
);

const StatCard = ({
    title,
    value,
    subtitle,
    icon: Icon,
    iconStyle,
}: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: ElementType;
    iconStyle: string;
}) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconStyle}`}>
                <Icon size={19} />
            </div>
        </div>
        <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {value}
        </p>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
);

const SprintReportPage = () => {
    const { projectId, sprintId } = useParams<{
        projectId: string;
        sprintId: string;
    }>();

    const {
        data: report,
        isLoading,
        isError,
        refetch,
    } = useGetSprintReport(projectId ?? "", sprintId ?? "");

    if (!projectId || !sprintId) {
        return (
            <div className="p-8 text-center text-red-600">
                Project ID or Sprint ID is missing.
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                    <p className="mt-4 text-sm font-medium text-slate-500">
                        Generating sprint report...
                    </p>
                </div>
            </div>
        );
    }

    if (isError || !report) {
        return (
            <div className="mx-auto max-w-xl p-8 text-center">
                <CircleAlert className="mx-auto h-10 w-10 text-red-500" />
                <h2 className="mt-4 text-lg font-bold text-slate-900">
                    Unable to load sprint report
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                    Something went wrong while loading the report.
                </p>
                <button
                    onClick={() => refetch()}
                    className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                    Try again
                </button>
                <div>
                    <Link
                        to={`/projects/${projectId}/sprints/${sprintId}`}
                        className="mt-4 inline-block text-sm font-medium text-slate-500 hover:text-indigo-600"
                    >
                        Back to Sprint
                    </Link>
                </div>
            </div>
        );
    }

    const { sprint, stories, tasks, developers, observations } = report;

    const taskStatuses = [
        { label: "To Do", count: tasks.todo, color: "bg-slate-400" },
        { label: "In Progress", count: tasks.inProgress, color: "bg-blue-500" },
        { label: "In Review", count: tasks.review, color: "bg-violet-500" },
        { label: "Blocked", count: tasks.blocked, color: "bg-red-500" },
        { label: "Completed", count: tasks.completed, color: "bg-emerald-500" },
    ];

    return (
        <div className="min-h-screen bg-slate-50/80 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to={`/projects/${projectId}/sprints/${sprintId}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
                    >
                        <ArrowLeft size={17} />
                        Back to Sprint
                    </Link>

                    <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
                        <BarChart3 size={15} />
                        Sprint Analytics
                    </span>
                </div>

                {/* Header */}
                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                    <div className="h-1.5 bg-gradient-to-r from-indigo-600 via-violet-500 to-sky-400" />
                    <div className="p-6 sm:p-8">
                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                            <div>
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                                        SPRINT REPORT
                                    </span>
                                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(sprint.status)}`}>
                                        {sprint.status}
                                    </span>
                                </div>

                                <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    {sprint.name}
                                </h1>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                                    {sprint.goal || "No sprint goal provided."}
                                </p>
                            </div>

                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                <BarChart3 size={27} />
                            </div>
                        </div>

                        <div className="mt-7 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <CalendarDays size={18} />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400">Start Date</p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                        {formatDate(sprint.startDate)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                    <CalendarDays size={18} />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400">End Date</p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                        {formatDate(sprint.endDate)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <CheckCircle2 size={18} />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-400">Completed At</p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                        {formatDate(sprint.completedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Summary cards */}
                <section>
                    <div className="mb-4">
                        <h2 className="text-lg font-bold text-slate-900">
                            Sprint Summary
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Key metrics for this Sprint.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total Story Points"
                            value={sprint.totalStoryPoints}
                            subtitle={`${sprint.completedStoryPoints} completed · ${sprint.remainingStoryPoints} remaining`}
                            icon={Zap}
                            iconStyle="bg-amber-50 text-amber-600"
                        />
                        <StatCard
                            title="Total Stories"
                            value={stories.total}
                            subtitle={`${stories.completed} completed · ${stories.remaining} remaining`}
                            icon={Target}
                            iconStyle="bg-indigo-50 text-indigo-600"
                        />
                        <StatCard
                            title="Total Tasks"
                            value={tasks.total}
                            subtitle={`${tasks.completed} completed · ${tasks.remaining} remaining`}
                            icon={ListTodo}
                            iconStyle="bg-blue-50 text-blue-600"
                        />
                        <StatCard
                            title="Developers"
                            value={developers.length}
                            subtitle="Active developers in this project"
                            icon={Users}
                            iconStyle="bg-emerald-50 text-emerald-600"
                        />
                    </div>
                </section>

                {/* Progress */}
                <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                    {/* Story progress */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Story Progress
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Completion based on Story count
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Target size={19} />
                            </div>
                        </div>

                        <div className="mt-7 flex items-end justify-between">
                            <p className="text-4xl font-bold text-slate-900">
                                {stories.completionPercentage}%
                            </p>
                            <p className="text-sm text-slate-500">
                                {stories.completed} of {stories.total} stories
                            </p>
                        </div>

                        <div className="mt-4">
                            <ProgressBar value={stories.completionPercentage} />
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-emerald-50 p-4">
                                <p className="text-xs font-medium text-emerald-700">
                                    Completed
                                </p>
                                <p className="mt-1 text-2xl font-bold text-emerald-800">
                                    {stories.completed}
                                </p>
                            </div>
                            <div className="rounded-xl bg-amber-50 p-4">
                                <p className="text-xs font-medium text-amber-700">
                                    Remaining
                                </p>
                                <p className="mt-1 text-2xl font-bold text-amber-800">
                                    {stories.remaining}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Task progress */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Task Progress
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Completion based on Task count
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <ListTodo size={19} />
                            </div>
                        </div>

                        <div className="mt-7 flex items-end justify-between">
                            <p className="text-4xl font-bold text-slate-900">
                                {tasks.completionPercentage}%
                            </p>
                            <p className="text-sm text-slate-500">
                                {tasks.completed} of {tasks.total} tasks
                            </p>
                        </div>

                        <div className="mt-4">
                            <ProgressBar
                                value={tasks.completionPercentage}
                                color="bg-emerald-500"
                            />
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-emerald-50 p-4">
                                <p className="text-xs font-medium text-emerald-700">
                                    Completed
                                </p>
                                <p className="mt-1 text-2xl font-bold text-emerald-800">
                                    {tasks.completed}
                                </p>
                            </div>
                            <div className="rounded-xl bg-amber-50 p-4">
                                <p className="text-xs font-medium text-amber-700">
                                    Remaining
                                </p>
                                <p className="mt-1 text-2xl font-bold text-amber-800">
                                    {tasks.remaining}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Sprint progress and task breakdown */}
                <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="font-bold text-slate-900">
                            Sprint Point Progress
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Completed Story Points against total planned points
                        </p>

                        <div className="mt-7 flex items-center gap-6">
                            <div
                                className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
                                style={{
                                    background: `conic-gradient(#4f46e5 ${Math.min(100, Math.max(0, sprint.progressPercentage))}%, #e2e8f0 0)`,
                                }}
                            >
                                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                                    <span className="text-2xl font-bold text-slate-900">
                                        {sprint.progressPercentage}%
                                    </span>
                                    <span className="text-[10px] text-slate-400">
                                        Complete
                                    </span>
                                </div>
                            </div>

                            <div className="min-w-0 flex-1 space-y-4">
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Completed points
                                    </p>
                                    <p className="text-xl font-bold text-emerald-600">
                                        {sprint.completedStoryPoints}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Remaining points
                                    </p>
                                    <p className="text-xl font-bold text-amber-600">
                                        {sprint.remainingStoryPoints}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="font-bold text-slate-900">
                            Task Status Breakdown
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Distribution of tasks across workflow stages
                        </p>

                        <div className="mt-6 space-y-5">
                            {taskStatuses.map((status) => {
                                const percentage = tasks.total > 0
                                    ? (status.count / tasks.total) * 100
                                    : 0;

                                return (
                                    <div key={status.label}>
                                        <div className="mb-2 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className={`h-2.5 w-2.5 rounded-full ${status.color}`} />
                                                <span className="text-sm font-medium text-slate-700">
                                                    {status.label}
                                                </span>
                                            </div>
                                            <span className="text-sm font-semibold text-slate-800">
                                                {status.count}
                                            </span>
                                        </div>
                                        <ProgressBar
                                            value={percentage}
                                            color={status.color}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Developer workload */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                <Users size={19} />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Developer Workload
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Task allocation and completion by developer
                                </p>
                            </div>
                        </div>
                    </div>

                    {developers.length === 0 ? (
                        <div className="p-10 text-center">
                            <Users className="mx-auto h-8 w-8 text-slate-300" />
                            <p className="mt-3 text-sm font-medium text-slate-600">
                                No developer workload available
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {developers.map((developer) => (
                                <div
                                    key={developer.userId}
                                    className="flex flex-col gap-5 p-5 sm:p-6"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            {developer.profileImage ? (
                                                <img
                                                    src={developer.profileImage}
                                                    alt={developer.name}
                                                    className="h-11 w-11 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-600">
                                                    {developer.name
                                                        .split(" ")
                                                        .map((part) => part[0])
                                                        .slice(0, 2)
                                                        .join("")
                                                        .toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-slate-900">
                                                    {developer.name}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {developer.assignedTasks} assigned tasks
                                                </p>
                                            </div>
                                        </div>

                                        <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                                            {developer.completionPercentage}% complete
                                        </span>
                                    </div>

                                    <ProgressBar
                                        value={developer.completionPercentage}
                                        color="bg-violet-500"
                                    />

                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                                        <div>
                                            <p className="text-xs text-slate-400">Completed</p>
                                            <p className="mt-1 font-bold text-emerald-600">
                                                {developer.completedTasks}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">Remaining</p>
                                            <p className="mt-1 font-bold text-amber-600">
                                                {developer.remainingTasks}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">In Progress</p>
                                            <p className="mt-1 font-bold text-blue-600">
                                                {developer.inProgressTasks}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">Blocked</p>
                                            <p className="mt-1 font-bold text-red-600">
                                                {developer.blockedTasks}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">Estimated Hours</p>
                                            <p className="mt-1 font-bold text-slate-800">
                                                {developer.estimatedHours}h
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Observations */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <Zap size={19} />
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Sprint Observations
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Important points from the current Sprint data
                            </p>
                        </div>
                    </div>

                    {observations.length === 0 ? (
                        <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                            No significant observations available for this Sprint.
                        </p>
                    ) : (
                        <div className="mt-5 space-y-3">
                            {observations.map((observation, index) => (
                                <div
                                    key={`${index}-${observation}`}
                                    className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"
                                >
                                    <CircleAlert
                                        size={17}
                                        className="mt-0.5 shrink-0 text-amber-500"
                                    />
                                    <p className="text-sm leading-6 text-slate-700">
                                        {observation}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-400">
                    <span>Nexora · Sprint Analytics</span>
                    <Link
                        to={`/projects/${projectId}/sprints/${sprintId}`}
                        className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                        Return to Sprint
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default SprintReportPage;
