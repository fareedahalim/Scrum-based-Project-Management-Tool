
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    ChevronRight,
    Target,
    Gauge,
} from "lucide-react";

import { useGetSprintsByProject } from "../../hooks/Sprint/sprintHooks";
import type { Sprint } from "../../types/sprintTypes";

const getStatusStyle = (status: Sprint["status"]) => {
    switch (status) {
        case "PLANNED":
            return "bg-blue-50 text-blue-700";
        case "ACTIVE":
            return "bg-green-50 text-green-700";
        case "COMPLETED":
            return "bg-gray-100 text-gray-700";
        case "CANCELLED":
            return "bg-red-50 text-red-700";
        default:
            return "bg-gray-100 text-gray-700";
    }
};

const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const SprintsPage = () => {
    const { projectId } = useParams<{ projectId: string }>();

    const {
        data: sprints,
        isLoading,
        isError,
        refetch,
    } = useGetSprintsByProject(projectId ?? "");

    if (!projectId) {
        return (
            <div className="p-6 text-center text-red-600">
                Project ID is missing.
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">

                {/* Header */}
                <div className="mb-6">
                    <Link
                        to={`/projects/${projectId}`}
                        className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Project
                    </Link>

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900">
                                Sprints
                            </h1>
                            <p className="mt-1 text-sm text-gray-500">
                                View and manage the Sprints in this project.
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white px-4 py-2">
                            <p className="text-xs text-gray-500">
                                Total Sprints
                            </p>
                            <p className="text-xl font-semibold text-gray-900">
                                {sprints?.length ?? 0}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {isLoading && (
                    <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
                        <p className="text-sm text-gray-500">
                            Loading Sprints...
                        </p>
                    </div>
                )}

                {/* Error */}
                {isError && !isLoading && (
                    <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
                        <p className="text-sm text-red-600">
                            Failed to load Sprints.
                        </p>

                        <button
                            onClick={() => refetch()}
                            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && !isError && sprints?.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <Target size={22} />
                        </div>

                        <h2 className="text-lg font-semibold text-gray-900">
                            No Sprints yet
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Sprints created for this project will appear here.
                        </p>

                        <Link
                            to={`/projects/${projectId}`}
                            className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                        >
                            Go to Project
                        </Link>
                    </div>
                )}

                {/* Sprint List */}
                {!isLoading && !isError && sprints && sprints.length > 0 && (
                    <div className="space-y-4">
                        {sprints.map((sprint) => (
                            <Link
                                key={sprint._id}
                                to={`/projects/${projectId}/sprints/${sprint._id}`}
                                className="group block rounded-xl border border-gray-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                                    <div className="min-w-0 flex-1">
                                        <div className="mb-2 flex flex-wrap items-center gap-3">
                                            <h2 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600">
                                                {sprint.name}
                                            </h2>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(sprint.status)}`}
                                            >
                                                {sprint.status}
                                            </span>
                                        </div>

                                        <p className="mb-4 text-sm leading-6 text-gray-500">
                                            {sprint.goal}
                                        </p>

                                        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <CalendarDays size={16} />
                                                <span>
                                                    {formatDate(sprint.startDate)}
                                                    {" - "}
                                                    {formatDate(sprint.endDate)}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Gauge size={16} />
                                                <span>
                                                    Capacity: {sprint.capacity}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end text-gray-400 transition group-hover:text-indigo-600">
                                        <span className="mr-1 text-sm">
                                            View Details
                                        </span>
                                        <ChevronRight size={18} />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SprintsPage;
