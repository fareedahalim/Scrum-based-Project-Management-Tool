
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    ArrowLeft,
    CalendarDays,
    Gauge,
    Target,
    UserRound,
    Clock3,
    BarChart3,
} from "lucide-react";
import toast from "react-hot-toast";

import type { RootState } from "../../store/store";
import SprintBacklog from "../../components/SprintBacklog/SprintBacklog";

import {
    useGetSprintById,
    useStartSprint,
    useCompleteSprint,
} from "../../hooks/Sprint/sprintHooks";

import type { Sprint } from "../../types/sprintTypes";
import { useGetProjectMembers } from "../../hooks/Project/ProjectMemberHook";
import axios from "axios";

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
        month: "long",
        year: "numeric",
    });
};

const SprintDetailsPage = () => {
    const { projectId, sprintId } = useParams<{
        projectId: string;
        sprintId: string;
    }>();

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

    const [showConfirmation, setShowConfirmation] = useState(false);

    const {
        data: sprint,
        isLoading,
        isError,
        refetch,
    } = useGetSprintById(projectId ?? "", sprintId ?? "");

    const { data: projectMembers } = useGetProjectMembers(projectId ?? "");

    const startSprintMutation = useStartSprint(
        projectId ?? "",
        sprintId ?? ""
    );

    const completeSprintMutation = useCompleteSprint(
        projectId ?? "",
        sprintId ?? ""
    );

    const currentMember = projectMembers?.members.find(
        (member) => member.userId === currentUserId
    );

    const canManageSprint =
        currentMember?.status === "ACTIVE" &&
        currentMember?.scrumRole === "SCRUM_MASTER";

    const isStarting = startSprintMutation.isPending;
    const isCompleting = completeSprintMutation.isPending;

   
const handleConfirmAction = async () => {
    try {
        if (sprint?.status === "PLANNED") {
            await startSprintMutation.mutateAsync();
            toast.success("Sprint started successfully.");
        } else if (sprint?.status === "ACTIVE") {
            await completeSprintMutation.mutateAsync();
            toast.success("Sprint completed successfully.");
        }

        setShowConfirmation(false);

    } catch (error: unknown) {
        console.error("Sprint lifecycle action failed:", error);

        let message = "Failed to update Sprint. Please try again.";

        if (axios.isAxiosError(error)) {
            message =
                error.response?.data?.message ||
                error.response?.data?.error ||
                error.message ||
                message;
        }

        toast.error(message);
    }
};


    if (!projectId || !sprintId) {
        return (
            <div className="p-6 text-center text-red-600">
                Project ID or Sprint ID is missing.
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="mx-auto max-w-5xl rounded-xl border border-gray-200 bg-white p-10 text-center">
                    <p className="text-sm text-gray-500">
                        Loading Sprint details...
                    </p>
                </div>
            </div>
        );
    }

    if (isError || !sprint) {
        return (
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-white p-10 text-center">
                    <p className="text-sm text-red-600">
                        Failed to load Sprint details.
                    </p>

                    <button
                        onClick={() => refetch()}
                        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const isActionLoading = isStarting || isCompleting;

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-5xl">

                {/* Back Navigation + Sprint Report */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to={`/projects/${projectId}/sprints`}
                        className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Sprints
                    </Link>

                    <Link
                        to={`/projects/${projectId}/sprints/${sprintId}/report`}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <BarChart3 size={17} />
                        View Sprint Report
                    </Link>
                </div>

                {/* Sprint Header */}
                <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                            <div className="mb-3 flex flex-wrap items-center gap-3">
                                <h1 className="text-2xl font-semibold text-gray-900">
                                    {sprint.name}
                                </h1>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(sprint.status)}`}
                                >
                                    {sprint.status}
                                </span>
                            </div>

                            <p className="max-w-2xl text-sm leading-6 text-gray-500">
                                {sprint.goal}
                            </p>
                        </div>

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Target size={23} />
                        </div>
                    </div>

                    {/* Sprint Lifecycle Actions */}
                    {canManageSprint && (
                        <div className="mt-6 border-t border-gray-100 pt-5">
                            {sprint.status === "PLANNED" && (
                                <button
                                    onClick={() => setShowConfirmation(true)}
                                    disabled={isActionLoading}
                                    className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Start Sprint
                                </button>
                            )}

                            {sprint.status === "ACTIVE" && (
                                <button
                                    onClick={() => setShowConfirmation(true)}
                                    disabled={isActionLoading}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Complete Sprint
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Sprint Information */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                    {/* Timeline */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                                <CalendarDays size={19} />
                            </div>

                            <h2 className="font-semibold text-gray-900">
                                Sprint Timeline
                            </h2>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <p className="text-xs text-gray-500">Start Date</p>
                                <p className="mt-1 text-sm font-medium text-gray-900">
                                    {formatDate(sprint.startDate)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-500">End Date</p>
                                <p className="mt-1 text-sm font-medium text-gray-900">
                                    {formatDate(sprint.endDate)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Capacity */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                                <Gauge size={19} />
                            </div>

                            <h2 className="font-semibold text-gray-900">
                                Sprint Capacity
                            </h2>
                        </div>

                        <p className="text-3xl font-semibold text-gray-900">
                            {sprint.capacity}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                            Planned capacity for this Sprint
                        </p>
                    </div>

                    {/* Created By */}
                   {/* Created By */}
{/* <div className="rounded-xl border border-gray-200 bg-white p-6">
    <h3 className="mb-3 text-sm font-semibold text-gray-500">
        Created By
    </h3>

    <p className="text-sm font-medium text-gray-900">
        {sprint.createdBy &&
        typeof sprint.createdBy === "object"
            ? `${sprint.createdBy.firstName} ${sprint.createdBy.lastName}`
            : "Unknown"}
    </p>
</div> */}

                    {/* Created At */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                                <Clock3 size={19} />
                            </div>

                            <h2 className="font-semibold text-gray-900">
                                Created At
                            </h2>
                        </div>

                        <p className="text-sm font-medium text-gray-900">
                            {formatDate(sprint.createdAt)}
                        </p>
                    </div>
                </div>

                {/* Sprint Backlog */}
                <SprintBacklog
                    projectId={projectId}
                    sprintId={sprintId}
                    sprintStatus={sprint.status}
                />
            </div>

            {/* Confirmation Modal */}
            {showConfirmation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <h2 className="text-lg font-semibold text-gray-900">
                            {sprint.status === "PLANNED"
                                ? "Start this Sprint?"
                                : "Complete this Sprint?"}
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-gray-600">
                            {sprint.status === "PLANNED"
                                ? "Are you sure you want to start this Sprint? Its status will change to ACTIVE."
                                : "Are you sure you want to complete this Sprint? DONE Stories will remain assigned to this Sprint. All unfinished non-archived Stories will return to the Product Backlog."}
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setShowConfirmation(false)}
                                disabled={isActionLoading}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleConfirmAction}
                                disabled={isActionLoading}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isActionLoading ? "Please wait..." : "Confirm"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SprintDetailsPage;
