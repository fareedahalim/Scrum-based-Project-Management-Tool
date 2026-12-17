
import { useSelector } from "react-redux";
import {
    DndContext,
    type DragEndEvent,
    type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { LoaderCircle, Info } from "lucide-react";

import type { RootState } from "../../store/store";


import {
    useGetSprintBacklog,
    useGetAvailableStoriesForSprint,
    useAddStoryToSprint,
    useRemoveStoryFromSprint,
} from "../../hooks/Sprint/sprintHooks";

import type { Sprint } from "../../types/sprintTypes";

import BacklogColumn from "./BacklogColumn";
import { useGetProjectMembers } from "../../hooks/Project/ProjectMemberHook";
import { isAxiosError } from "axios";

interface SprintBacklogProps {
    projectId: string;
    sprintId: string;
    sprintStatus: Sprint["status"];
}

export default function SprintBacklog({
    projectId,
    sprintId,
    sprintStatus,
}: SprintBacklogProps) {



    const [activeStoryId, setActiveStoryId] = useState<string | null>(null);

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

    const {
        data: sprintBacklog,
        isLoading: isBacklogLoading,
        isError: isBacklogError,
    } = useGetSprintBacklog(projectId, sprintId);

    const {
        data: availableStories,
        isLoading: isAvailableLoading,
        isError: isAvailableError,
    } = useGetAvailableStoriesForSprint(projectId);

    const {
        data: projectMembers,
        isLoading: isMembersLoading,
    } = useGetProjectMembers(projectId);

    const addStoryMutation = useAddStoryToSprint(projectId, sprintId);
    const removeStoryMutation = useRemoveStoryFromSprint(projectId, sprintId);

    const currentMember = projectMembers?.members.find(
        (member) =>
            member.userId === currentUserId &&
            member.status === "ACTIVE"
    );

    const canManageBacklog =
        sprintStatus === "PLANNED" &&
        currentMember?.scrumRole === "SCRUM_MASTER";

    const canCreateTasks =
        sprintStatus === "ACTIVE" &&
        currentMember?.status === "ACTIVE" &&
        currentMember?.scrumRole === "SCRUM_MASTER";

    const handleDragStart = (event: DragStartEvent) => {
        setActiveStoryId(String(event.active.id));
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveStoryId(null);

        if (!canManageBacklog) return;

        const { active, over } = event;

        if (!over) return;

        const storyId = String(active.id);
        const targetColumn = String(over.id);

        const storySource = active.data.current?.source as
            | "product"
            | "sprint"
            | undefined;

        if (
            storySource === "product" &&
            targetColumn === "sprint-backlog"
        ) {
            addStoryMutation.mutate(storyId, {
                onSuccess: () => {
                    toast.success("Story added to Sprint Backlog");
                },
               onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : isAxiosError(error)
                ? error.message
                : "Failed to add story to Sprint";

    toast.error(message);
},
            });
        }

        if (
            storySource === "sprint" &&
            targetColumn === "product-backlog"
        ) {
            removeStoryMutation.mutate(storyId, {
                onSuccess: () => {
                    toast.success("Story moved to Product Backlog");
                },
                onError: (error) => {
    const message =
        isAxiosError(error) &&
        typeof error.response?.data?.message === "string"
            ? error.response.data.message
            : isAxiosError(error)
                ? error.message
                : "Failed to remove story from Sprint";

    toast.error(message);
},
            });
        }
    };

    if (isBacklogLoading || isAvailableLoading || isMembersLoading) {
        return (
            <div className="mt-8 flex items-center justify-center rounded-xl border border-gray-200 bg-white p-10">
                <LoaderCircle className="mr-2 animate-spin text-indigo-600" />
                <span className="text-sm text-gray-500">
                    Loading Sprint Backlog...
                </span>
            </div>
        );
    }

    if (isBacklogError || isAvailableError || !sprintBacklog) {
        return (
            <div className="mt-8 rounded-xl border border-red-200 bg-white p-6 text-center">
                <p className="text-sm text-red-600">
                    Failed to load Sprint Backlog.
                </p>
            </div>
        );
    }

    const storiesInSprint = sprintBacklog.stories;
    const storiesInProductBacklog = availableStories ?? [];

    return (
        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                        Sprint Backlog
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        {canManageBacklog
                            ? "Drag stories between Product Backlog and Sprint Backlog."
                            : "View the Product Backlog and Sprint Backlog."}
                    </p>
                </div>

                <div className="rounded-lg bg-indigo-50 px-4 py-3">
                    <p className="text-xs text-indigo-600">
                        Sprint Capacity
                    </p>

                    <p className="mt-1 text-lg font-semibold text-indigo-900">
                        {sprintBacklog.totalStoryPoints} /{" "}
                        {sprintBacklog.sprint.capacity} points
                    </p>

                    <p className="text-xs text-indigo-600">
                        {sprintBacklog.remainingCapacity} points remaining
                    </p>
                </div>
            </div>

            {!canManageBacklog && (
                <div className="mb-5 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
                    {sprintStatus === "PLANNED"
                        ? "Only the assigned Scrum Master can move stories."
                        : "Sprint has started or finished. Story movement is disabled. You can still view both backlogs."}
                </div>
            )}

           {sprintStatus === "PLANNED" &&
    storiesInSprint.length > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <Info size={20} className="mt-0.5 text-amber-600" />

            <div>
                <h3 className="text-sm font-semibold text-amber-900">
                    Sprint Not Started Yet
                </h3>

                <p className="mt-1 text-sm text-amber-800">
                    Start this Sprint to enable task creation and begin
                    the development workflow.
                </p>
            </div>
        </div>
    )}

            <DndContext
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <BacklogColumn
                        id="product-backlog"
                        title="Product Backlog"
                        stories={storiesInProductBacklog}
                        source="product"
                        canDrag={canManageBacklog}
                        projectId={projectId}
                        canCreateTask={false}
                    />

                    <BacklogColumn
                        id="sprint-backlog"
                        title="Sprint Backlog"
                        stories={storiesInSprint}
                        source="sprint"
                        canDrag={canManageBacklog}
                        projectId={projectId}
                        canCreateTask={canCreateTasks}
                    />
                </div>
            </DndContext>

            {activeStoryId && (
                <p className="mt-4 text-center text-xs text-gray-400">
                    Moving story...
                </p>
            )}
        </section>
    );
}
