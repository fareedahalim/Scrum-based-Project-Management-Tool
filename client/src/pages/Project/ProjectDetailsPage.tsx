import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    FolderKanban,
    Users,
    Plus,
    X,
    UserRound,
    Pencil,
    Trash2,
    AlertTriangle,
    Archive,
} from "lucide-react";
import axios from "axios";

import {
    useGetProjectById,
    useArchiveProject,
} from "../../hooks/Project/ProjectHook";

import {
    useGetProjectMembers,
    useGetAvailableProjectMembers,
    useAddProjectMember,
    useUpdateProjectMemberRole,
    useRemoveProjectMember,
} from "../../hooks/Project/ProjectMemberHook";

import type {
    ProjectPriority,
    ProjectStatus,
} from "../../types/projectTypes";

import type {
    ProjectScrumRole,
} from "../../services/Project/projectMemberService";
import { useGetSprintsByProject } from "../../hooks/Sprint/sprintHooks";
import CreateSprintModal from "../../components/modals/Sprint/CreateSprintModal";
import WorkItemPriorityOverview from "../../components/Project/WorkItemPriorityOverview";

const statusStyles: Record<ProjectStatus, string> = {
    PLANNING: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
    ACTIVE: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    ON_HOLD: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
    COMPLETED: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-200",
    ARCHIVED: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
};

const priorityStyles: Record<ProjectPriority, string> = {
    LOW: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
    MEDIUM: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
    HIGH: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200",
    CRITICAL: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
};

const formatDate = (date?: string | null) => {
    if (!date) return "Not set";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not set";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const formatScrumRole = (role: ProjectScrumRole) => {
    switch (role) {
        case "PRODUCT_OWNER":
            return "Product Owner";
        case "SCRUM_MASTER":
            return "Scrum Master";
        case "DEVELOPER":
            return "Developer";
        default:
            return role;
    }
};

const ProjectDetailsPage = () => {
    const navigate = useNavigate();
    const { projectId } = useParams<{ projectId: string }>();

    const currentUser = useSelector(
        (state: RootState) => state.auth.user
    );

    // Add member modal
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [selectedScrumRole, setSelectedScrumRole] =
        useState<ProjectScrumRole>("DEVELOPER");

    // Edit role modal
    const [selectedEditMember, setSelectedEditMember] = useState<{
        userId: string;
        firstName: string;
        lastName: string;
        scrumRole: ProjectScrumRole;
    } | null>(null);

    const [editScrumRole, setEditScrumRole] =
        useState<ProjectScrumRole>("DEVELOPER");

    // Archive project modal
    const archiveProjectMutation = useArchiveProject();
    const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
    const [archiveError, setArchiveError] = useState("");

    // Create sprint modal
    const [isCreateSprintOpen, setIsCreateSprintOpen] = useState(false);

    // Remove member confirmation modal
    const [selectedRemoveMember, setSelectedRemoveMember] = useState<{
        userId: string;
        firstName: string;
        lastName: string;
    } | null>(null);

    // Project query
    const {
        data: project,
        isLoading,
        isError,
        error,
        refetch,
    } = useGetProjectById(projectId ?? "");

    useEffect(() => {
        if (
            isError &&
            axios.isAxiosError(error) &&
            error.response?.status === 404
        ) {
            navigate("/projects", { replace: true });
        }
    }, [isError, error, navigate]);

    const {
        data: sprints,
        isLoading: isSprintsLoading,
        isError: isSprintsError,
        refetch: refetchSprints,
    } = useGetSprintsByProject(projectId ?? "");

    // Project members query
    const {
        data: projectMembersData,
        isLoading: isMembersLoading,
        isError: isMembersError,
        refetch: refetchProjectMembers,
    } = useGetProjectMembers(projectId ?? "");

    const isAdmin = currentUser?.role === "ADMIN";

    // Available members are only needed by administrators.
    const {
        data: availableMembers,
        isLoading: isAvailableMembersLoading,
        isError: isAvailableMembersError,
        refetch: refetchAvailableMembers,
    } = useGetAvailableProjectMembers(projectId ?? "", isAdmin);

    // Member mutations
    const addProjectMemberMutation = useAddProjectMember(
        projectId ?? ""
    );

    const updateProjectMemberRoleMutation =
        useUpdateProjectMemberRole(projectId ?? "");

    const removeProjectMemberMutation =
        useRemoveProjectMember(projectId ?? "");

    const projectMembers = projectMembersData?.members ?? [];

    const currentUserId = currentUser
        ? ("id" in currentUser
            ? String(currentUser.id)
            : String(currentUser._id ?? ""))
        : "";

    const currentProjectMember = projectMembers.find(
        (member) =>
            String(member.userId) === currentUserId &&
            member.status === "ACTIVE"
    );

    const currentScrumRole = currentProjectMember?.scrumRole;

    const isProductOwner = currentScrumRole === "PRODUCT_OWNER";
    const isScrumMaster = currentScrumRole === "SCRUM_MASTER";
    const isDeveloper = currentScrumRole === "DEVELOPER";

    // Project administration permissions
    const canEditProject = isAdmin;
    const canArchiveProject = isAdmin;
    const canManageMembers = isAdmin;

    // Backlog access is available to all project roles.
    // Only the Product Owner can manage backlog items.
    const canViewBacklog = isAdmin || Boolean(currentScrumRole);


    // These modules are not linked until their frontend routes/pages exist.
    // Do not display links to unimplemented modules.
    const hasSprintModule = true;
    const hasTaskModule = false;

    const canShowSprintNavigation =
        hasSprintModule && (isScrumMaster || isProductOwner);

    const canShowTaskNavigation =
        hasTaskModule && isDeveloper;

    // Check whether these Scrum roles are already assigned.
    const hasProductOwner = projectMembers.some(
        (member) =>
            member.scrumRole === "PRODUCT_OWNER" &&
            member.status === "ACTIVE"
    );

    const hasScrumMaster = projectMembers.some(
        (member) =>
            member.scrumRole === "SCRUM_MASTER" &&
            member.status === "ACTIVE"
    );

    // Add member
    const handleAddMember = async () => {
        if (!projectId || !selectedUserId || !isAdmin) return;

        try {
            await addProjectMemberMutation.mutateAsync({
                userId: selectedUserId,
                scrumRole: selectedScrumRole,
            });

            setSelectedUserId("");
            setSelectedScrumRole("DEVELOPER");
            setIsAddMemberOpen(false);
        } catch {
            // The mutation error is displayed inside the modal.
        }
    };

    const closeAddMemberModal = () => {
        if (addProjectMemberMutation.isPending) return;

        setIsAddMemberOpen(false);
        setSelectedUserId("");
        setSelectedScrumRole("DEVELOPER");
    };

    // Open edit role modal
    const openEditRoleModal = (member: {
        userId: string;
        firstName: string;
        lastName: string;
        scrumRole: ProjectScrumRole;
    }) => {
        if (!isAdmin) return;

        setSelectedEditMember(member);
        setEditScrumRole(member.scrumRole);
    };

    // Update member Scrum role
    const handleUpdateScrumRole = async () => {
        if (!projectId || !selectedEditMember || !isAdmin) return;

        try {
            await updateProjectMemberRoleMutation.mutateAsync({
                userId: selectedEditMember.userId,
                payload: {
                    scrumRole: editScrumRole,
                },
            });

            setSelectedEditMember(null);
        } catch {
            // The mutation error is displayed inside the edit modal.
        }
    };

    const closeEditRoleModal = () => {
        if (updateProjectMemberRoleMutation.isPending) return;

        setSelectedEditMember(null);
    };

    // Archive project
    const handleArchiveProject = async () => {
        if (
            !isAdmin ||
            !project ||
            project.status !== "PLANNING" ||
            !projectId
        ) {
            return;
        }

        setArchiveError("");

        try {
            await archiveProjectMutation.mutateAsync(projectId);

            setIsArchiveModalOpen(false);
            navigate("/projects", { replace: true });
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                setArchiveError(
                    error.response?.data?.message ??
                    "Unable to archive the project. Please try again."
                );
            } else {
                setArchiveError(
                    "Unable to archive the project. Please try again."
                );
            }
        }
    };

    const closeArchiveModal = () => {
        if (archiveProjectMutation.isPending) return;

        setIsArchiveModalOpen(false);
        setArchiveError("");
    };

    // Remove member
    const handleRemoveMember = async () => {
        if (!isAdmin || !projectId || !selectedRemoveMember) return;

        try {
            await removeProjectMemberMutation.mutateAsync(
                selectedRemoveMember.userId
            );

            setSelectedRemoveMember(null);
        } catch {
            // The mutation error is displayed inside the confirmation modal.
        }
    };

    const closeRemoveMemberModal = () => {
        if (removeProjectMemberMutation.isPending) return;

        setSelectedRemoveMember(null);
    };

    if (!projectId) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-10">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
                        <AlertTriangle className="h-7 w-7 text-red-500" />
                    </div>

                    <h2 className="mt-5 text-lg font-semibold text-slate-900">
                        Project not found
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        Project ID is missing from the URL.
                    </p>

                    <button
                        type="button"
                        onClick={() => navigate("/projects")}
                        className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                    >
                        Back to Projects
                    </button>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                    <p className="text-sm font-medium text-slate-500">
                        Loading project details...
                    </p>
                </div>
            </div>
        );
    }

    if (isError || !project) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-10">
                <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
                        <AlertTriangle className="h-7 w-7 text-red-500" />
                    </div>

                    <h2 className="mt-5 text-lg font-semibold text-slate-900">
                        Unable to load project
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        Failed to load project details. Please try again.
                    </p>

                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                        >
                            Try again
                        </button>

                        <button
                            type="button"
                            onClick={() => navigate("/projects")}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            Back to Projects
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const isProjectArchived = project.status === "ARCHIVED";
    const canEditProjectNow =
        canEditProject &&
        project.status === "PLANNING";

    const canArchiveProjectNow =
        canArchiveProject &&
        project.status === "PLANNING";

    const canManageMembersNow =
        canManageMembers &&
        !isProjectArchived;

    return (
        <div className="min-h-screen bg-slate-50/80 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Back navigation */}
                <button
                    type="button"
                    onClick={() => navigate("/projects")}
                    className="group inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-700"
                >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white transition group-hover:border-indigo-200 group-hover:bg-indigo-50">
                        <ArrowLeft size={16} />
                    </span>
                    Back to Projects
                </button>

                {/* Project navigation */}
                <nav
                    aria-label="Project navigation"
                    className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm"
                >
                    <button
                        type="button"
                        className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
                        aria-current="page"
                    >
                        Overview
                    </button>

                    {canViewBacklog && (
                        <Link
                            to={`/projects/${projectId}/backlog`}
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            Product Backlog
                        </Link>
                    )}

                    {canViewBacklog && (
                        <Link
                            to={`/projects/${projectId}/sprint-planning`}
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            Sprint Planning
                        </Link>
                    )}

                    {canShowSprintNavigation && (
                        <Link
                            to={`/projects/${projectId}/sprints`}
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            Sprints
                        </Link>
                    )}

                    {canShowTaskNavigation && (
                        <Link
                            to={`/projects/${projectId}/tasks`}
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            Tasks
                        </Link>
                    )}

                    {!isAdmin &&
                        !isMembersLoading &&
                        !isMembersError &&
                        !currentScrumRole && (
                            <p className="w-full rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:ml-2 sm:w-auto">
                                Your Scrum role for this project could not be determined. Please check your project membership.
                            </p>
                        )}
                </nav>

                {/* Project heading */}
                <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="h-1.5 bg-gradient-to-r from-indigo-600 via-violet-500 to-sky-400" />

                    <div className="p-5 sm:p-7 lg:p-8">
                        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-start">
                            <div className="flex min-w-0 items-start gap-4">
                                <div
                                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${isProjectArchived
                                        ? "bg-slate-100"
                                        : "bg-indigo-50"
                                        }`}
                                >
                                    <FolderKanban
                                        size={27}
                                        className={
                                            isProjectArchived
                                                ? "text-slate-500"
                                                : "text-indigo-600"
                                        }
                                    />
                                </div>

                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold tracking-wider text-slate-600">
                                            {project.key}
                                        </span>
                                        <span className="text-xs font-medium text-slate-400">
                                            Project workspace
                                        </span>
                                    </div>

                                    <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                        {project.name}
                                    </h1>

                                    <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500 sm:text-base">
                                        {project.description ||
                                            "No description provided."}
                                    </p>

                                    {/* Project actions: Admin only */}
                                    {(canEditProjectNow || canArchiveProjectNow) && (
                                        <div className="mt-6 flex flex-wrap gap-3">
                                            {canEditProjectNow && (
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/projects/${projectId}/edit`)}
                                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                                                >
                                                    <Pencil size={16} />
                                                    Edit Project
                                                </button>
                                            )}

                                            {canArchiveProjectNow && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setArchiveError("");
                                                        setIsArchiveModalOpen(true);
                                                    }}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:border-amber-300 hover:bg-amber-100"
                                                >
                                                    <Archive size={16} />
                                                    Archive Project
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                                <span
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${statusStyles[project.status]}`}
                                >
                                    {project.status.replace("_", " ")}
                                </span>

                                <span
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${priorityStyles[project.priority]}`}
                                >
                                    {project.priority} priority
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Archived project notice */}
                {isProjectArchived && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-100/80 p-5">
                        <div className="flex items-start gap-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                                <Archive
                                    size={19}
                                    className="text-slate-500"
                                />
                            </div>

                            <div>
                                <h2 className="font-semibold text-slate-800">
                                    This project is archived
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                    This project is preserved for reference.
                                    Project editing, archiving, and member-management
                                    actions are unavailable.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Project information */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                    {/* Project overview */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 lg:col-span-2">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                                <FolderKanban size={19} className="text-indigo-600" />
                            </div>

                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Project Overview
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Essential project information
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Project Name
                                </p>
                                <p className="mt-2 break-words text-sm font-semibold text-slate-800">
                                    {project.name}
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Project Key
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-800">
                                    {project.key}
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Created At
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-800">
                                    {formatDate(project.createdAt)}
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Last Updated
                                </p>
                                <p className="mt-2 text-sm font-semibold text-slate-800">
                                    {formatDate(project.updatedAt)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Timeline */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50">
                                <CalendarDays size={19} className="text-violet-600" />
                            </div>

                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Timeline
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Project schedule
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                                    <CalendarDays size={17} className="text-indigo-600" />
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-slate-400">
                                        Start Date
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                        {formatDate(project.startDate)}
                                    </p>
                                </div>
                            </div>

                            <div className="h-px bg-slate-100" />

                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                                    <CalendarDays size={17} className="text-slate-600" />
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-slate-400">
                                        End Date
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                        {formatDate(project.endDate)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                    <WorkItemPriorityOverview projectId={projectId} />
                    {/* Project Sprints */}
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50">
                                    <CalendarDays size={19} className="text-sky-600" />
                                </div>

                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Sprints
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        View and manage the Sprints planned for this project.
                                    </p>
                                </div>
                            </div>

                            {isScrumMaster &&
                                project.status !== "COMPLETED" &&
                                project.status !== "ARCHIVED" && (
                                    <button
                                        type="button"
                                        onClick={() => setIsCreateSprintOpen(true)}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                                    >
                                        <Plus size={17} />
                                        Create Sprint
                                    </button>
                                )}
                        </div>

                        <div className="mt-6">
                            {isSprintsLoading ? (
                                <p className="rounded-xl bg-slate-50 py-10 text-center text-sm font-medium text-slate-500">
                                    Loading Sprints...
                                </p>
                            ) : isSprintsError ? (
                                <div className="rounded-xl border border-red-100 bg-red-50/60 py-10 text-center">
                                    <p className="text-sm font-medium text-red-600">
                                        Failed to load Sprints.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => refetchSprints()}
                                        className="mt-3 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : !sprints || sprints.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-12 text-center">
                                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                                        <CalendarDays
                                            size={25}
                                            className="text-slate-400"
                                        />
                                    </div>

                                    <p className="mt-4 font-semibold text-slate-800">
                                        No Sprints created yet
                                    </p>

                                    <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                                        Sprints created for this project will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {sprints.map((sprint) => (
                                        <Link
                                            key={sprint._id}
                                            to={`/projects/${projectId}/sprints/${sprint._id}`}
                                            className="group block rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h3 className="break-words font-bold text-slate-900">
                                                        {sprint.name}
                                                    </h3>

                                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                                                        {sprint.goal}
                                                    </p>
                                                </div>

                                                <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                                                    {sprint.status}
                                                </span>
                                            </div>

                                            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                        Start Date
                                                    </p>

                                                    <p className="mt-1.5 text-sm font-semibold text-slate-700">
                                                        {formatDate(sprint.startDate)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                                        End Date
                                                    </p>

                                                    <p className="mt-1.5 text-sm font-semibold text-slate-700">
                                                        {formatDate(sprint.endDate)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600">
                                                <Users size={15} className="text-slate-400" />
                                                Capacity: {sprint.capacity} story points
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Project team and members */}
                <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50">
                                <Users size={21} className="text-indigo-600" />
                            </div>

                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Project Team and Members
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    {projectMembers.length}{" "}
                                    {projectMembers.length === 1
                                        ? "member"
                                        : "members"}{" "}
                                    assigned to this project.
                                </p>
                            </div>
                        </div>

                        {canManageMembersNow && (
                            <button
                                type="button"
                                onClick={() => {
                                    setIsAddMemberOpen(true);
                                    void refetchAvailableMembers();
                                }}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                            >
                                <Plus size={17} />
                                Add Member
                            </button>
                        )}
                    </div>

                    <div className="p-5 sm:p-6">
                        {isMembersLoading ? (
                            <p className="rounded-xl bg-slate-50 py-10 text-center text-sm font-medium text-slate-500">
                                Loading project members...
                            </p>
                        ) : isMembersError ? (
                            <div className="rounded-xl border border-red-100 bg-red-50/60 py-10 text-center">
                                <p className="text-sm font-medium text-red-600">
                                    Failed to load project members.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => refetchProjectMembers()}
                                    className="mt-3 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                >
                                    Try again
                                </button>
                            </div>
                        ) : projectMembers.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-12 text-center">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                                    <Users
                                        size={25}
                                        className="text-slate-400"
                                    />
                                </div>

                                <p className="mt-4 font-semibold text-slate-800">
                                    No project members found
                                </p>

                                <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">
                                    Members of the assigned team should appear here automatically.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {projectMembers.map((member) => {
                                    const canEditMember =
                                        isAdmin &&
                                        project.status !== "ARCHIVED" &&
                                        member.membershipSource === "INDIVIDUAL" &&
                                        member.status === "ACTIVE";

                                    const canRemoveMember =
                                        canEditMember &&
                                        member.scrumRole === "DEVELOPER";

                                    return (
                                        <div
                                            key={member.userId}
                                            className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                {member.profileImage ? (
                                                    <img
                                                        src={member.profileImage}
                                                        alt={`${member.firstName} ${member.lastName}`}
                                                        className="h-12 w-12 shrink-0 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-slate-200"
                                                    />
                                                ) : (
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                                                        <UserRound size={22} />
                                                    </div>
                                                )}

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-900">
                                                        {member.firstName}{" "}
                                                        {member.lastName}
                                                    </p>

                                                    <p className="mt-1 truncate text-sm text-slate-500">
                                                        {member.email}
                                                    </p>

                                                    {member.teamName && (
                                                        <p className="mt-1.5 text-xs font-medium text-slate-400">
                                                            Team: {member.teamName}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                                <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-100">
                                                    {formatScrumRole(member.scrumRole)}
                                                </span>

                                                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                                                    {member.role}
                                                </span>

                                                {canEditMember && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditRoleModal({
                                                                userId: member.userId,
                                                                firstName: member.firstName,
                                                                lastName: member.lastName,
                                                                scrumRole: member.scrumRole,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                                                    >
                                                        <Pencil size={14} />
                                                        Edit Role
                                                    </button>
                                                )}

                                                {canRemoveMember && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedRemoveMember({
                                                                userId: member.userId,
                                                                firstName: member.firstName,
                                                                lastName: member.lastName,
                                                            })
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                                                    >
                                                        <Trash2 size={14} />
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* Add member modal */}
            {isAddMemberOpen && isAdmin && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={closeAddMemberModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-project-member-title"
                        className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl shadow-slate-950/20"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
                            <div>
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                                    <Users size={19} className="text-indigo-600" />
                                </div>

                                <h2
                                    id="add-project-member-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Add Project Member
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-slate-500">
                                    Select a user and assign a Scrum role.
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Close modal"
                                disabled={addProjectMemberMutation.isPending}
                                onClick={closeAddMemberModal}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="px-6 py-5">
                            {isAvailableMembersLoading ? (
                                <p className="py-8 text-center text-sm font-medium text-slate-500">
                                    Loading available members...
                                </p>
                            ) : isAvailableMembersError ? (
                                <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                                    <p className="text-sm text-red-700">
                                        Failed to load available members.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => refetchAvailableMembers()}
                                        className="mt-3 text-sm font-semibold text-red-700 underline underline-offset-4"
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-5">
                                        <div>
                                            <label
                                                htmlFor="project-member"
                                                className="mb-2 block text-sm font-semibold text-slate-700"
                                            >
                                                Select Member
                                            </label>

                                            <select
                                                id="project-member"
                                                value={selectedUserId}
                                                onChange={(event) =>
                                                    setSelectedUserId(event.target.value)
                                                }
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                                            >
                                                <option value="">
                                                    Select a member
                                                </option>

                                                {(availableMembers ?? []).map((member) => (
                                                    <option
                                                        key={member.userId}
                                                        value={member.userId}
                                                    >
                                                        {member.firstName}{" "}
                                                        {member.lastName} ({member.email})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="project-scrum-role"
                                                className="mb-2 block text-sm font-semibold text-slate-700"
                                            >
                                                Scrum Role
                                            </label>

                                            <select
                                                id="project-scrum-role"
                                                value={selectedScrumRole}
                                                onChange={(event) =>
                                                    setSelectedScrumRole(
                                                        event.target.value as ProjectScrumRole
                                                    )
                                                }
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                                            >
                                                <option value="DEVELOPER">
                                                    Developer
                                                </option>

                                                {!hasProductOwner && (
                                                    <option value="PRODUCT_OWNER">
                                                        Product Owner
                                                    </option>
                                                )}

                                                {!hasScrumMaster && (
                                                    <option value="SCRUM_MASTER">
                                                        Scrum Master
                                                    </option>
                                                )}
                                            </select>
                                        </div>

                                        {(availableMembers ?? []).length === 0 && (
                                            <p className="rounded-xl border border-amber-100 bg-amber-50 p-3.5 text-sm leading-6 text-amber-800">
                                                No additional members are available to add.
                                            </p>
                                        )}

                                        {addProjectMemberMutation.isError && (
                                            <p className="rounded-xl border border-red-100 bg-red-50 p-3.5 text-sm leading-6 text-red-700">
                                                Could not add this member. Please check the
                                                role assignment and try again.
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                        <button
                                            type="button"
                                            disabled={addProjectMemberMutation.isPending}
                                            onClick={closeAddMemberModal}
                                            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            disabled={
                                                !selectedUserId ||
                                                addProjectMemberMutation.isPending ||
                                                (availableMembers ?? []).length === 0
                                            }
                                            onClick={handleAddMember}
                                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {addProjectMemberMutation.isPending
                                                ? "Adding..."
                                                : "Add Member"}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Edit role modal */}
            {selectedEditMember && isAdmin && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={closeEditRoleModal}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="edit-project-member-title"
                        className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl shadow-slate-950/20"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
                            <div>
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
                                    <Pencil size={18} className="text-indigo-600" />
                                </div>

                                <h2
                                    id="edit-project-member-title"
                                    className="text-lg font-bold text-slate-900"
                                >
                                    Edit Scrum Role
                                </h2>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    Change the project role for{" "}
                                    <span className="font-semibold text-slate-800">
                                        {selectedEditMember.firstName}{" "}
                                        {selectedEditMember.lastName}
                                    </span>
                                    .
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="Close modal"
                                disabled={updateProjectMemberRoleMutation.isPending}
                                onClick={closeEditRoleModal}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="px-6 py-5">
                            <label
                                htmlFor="edit-project-scrum-role"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Scrum Role
                            </label>

                            <select
                                id="edit-project-scrum-role"
                                value={editScrumRole}
                                onChange={(event) =>
                                    setEditScrumRole(
                                        event.target.value as ProjectScrumRole
                                    )
                                }
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                            >
                                <option value="DEVELOPER">Developer</option>
                                <option value="PRODUCT_OWNER">Product Owner</option>
                                <option value="SCRUM_MASTER">Scrum Master</option>
                            </select>

                            {updateProjectMemberRoleMutation.isError && (
                                <p className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3.5 text-sm leading-6 text-red-700">
                                    Could not update the Scrum role. The role may
                                    already be assigned to another member. Please try again.
                                </p>
                            )}

                            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    disabled={updateProjectMemberRoleMutation.isPending}
                                    onClick={closeEditRoleModal}
                                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    disabled={
                                        editScrumRole === selectedEditMember.scrumRole ||
                                        updateProjectMemberRoleMutation.isPending
                                    }
                                    onClick={handleUpdateScrumRole}
                                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {updateProjectMemberRoleMutation.isPending
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Remove member confirmation modal */}
            {selectedRemoveMember && isAdmin && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={closeRemoveMemberModal}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="remove-project-member-title"
                        aria-describedby="remove-project-member-description"
                        className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl shadow-slate-950/20"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50">
                                    <AlertTriangle
                                        size={23}
                                        className="text-red-600"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h2
                                        id="remove-project-member-title"
                                        className="text-lg font-bold text-slate-900"
                                    >
                                        Remove Project Member?
                                    </h2>

                                    <p
                                        id="remove-project-member-description"
                                        className="mt-2 text-sm leading-6 text-slate-500"
                                    >
                                        Are you sure you want to remove{" "}
                                        <span className="font-semibold text-slate-900">
                                            {selectedRemoveMember.firstName}{" "}
                                            {selectedRemoveMember.lastName}
                                        </span>{" "}
                                        from this project? This action will remove
                                        their active individual project membership.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    aria-label="Close modal"
                                    disabled={removeProjectMemberMutation.isPending}
                                    onClick={closeRemoveMemberModal}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            {removeProjectMemberMutation.isError && (
                                <p className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3.5 text-sm text-red-700">
                                    Could not remove this member. Please try again.
                                </p>
                            )}

                            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    disabled={removeProjectMemberMutation.isPending}
                                    onClick={closeRemoveMemberModal}
                                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Keep Member
                                </button>

                                <button
                                    type="button"
                                    disabled={removeProjectMemberMutation.isPending}
                                    onClick={handleRemoveMember}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Trash2 size={16} />
                                    {removeProjectMemberMutation.isPending
                                        ? "Removing..."
                                        : "Remove Member"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Archive project confirmation modal */}
            {isArchiveModalOpen && isAdmin && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
                    onClick={closeArchiveModal}
                >
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="archive-project-title"
                        aria-describedby="archive-project-description"
                        className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl shadow-slate-950/20"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50">
                                    <Archive
                                        size={23}
                                        className="text-amber-600"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h2
                                        id="archive-project-title"
                                        className="text-lg font-bold text-slate-900"
                                    >
                                        Archive Project?
                                    </h2>

                                    <p
                                        id="archive-project-description"
                                        className="mt-2 text-sm leading-6 text-slate-500"
                                    >
                                        Are you sure you want to archive{" "}
                                        <span className="font-semibold text-slate-900">
                                            {project.name}
                                        </span>
                                        ? The project will be marked as archived
                                        and will remain in the database.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    aria-label="Close modal"
                                    disabled={archiveProjectMutation.isPending}
                                    onClick={closeArchiveModal}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            {archiveError && (
                                <p className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3.5 text-sm leading-6 text-red-700">
                                    {archiveError}
                                </p>
                            )}

                            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    disabled={archiveProjectMutation.isPending}
                                    onClick={closeArchiveModal}
                                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    disabled={archiveProjectMutation.isPending}
                                    onClick={handleArchiveProject}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 focus:outline-none focus:ring-4 focus:ring-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Archive size={16} />
                                    {archiveProjectMutation.isPending
                                        ? "Archiving..."
                                        : "Archive Project"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Sprint Modal */}
            <CreateSprintModal
                isOpen={isCreateSprintOpen}
                onClose={() => setIsCreateSprintOpen(false)}
                projectId={projectId}
            />
        </div>
    );
};

export default ProjectDetailsPage;