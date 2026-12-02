
import { useState } from "react";
import { useParams } from "react-router-dom";
import {
    CalendarDays,
    Clock,
    Video,
    Pencil,
} from "lucide-react";
import { useSelector } from "react-redux";

import type { RootState } from "../../store/store";
import { useCancelSprintPlanningMeeting } from "../../hooks/Meeting/meetingHooks";
import { toast } from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { useGetMeetingsByProject } from "../../hooks/Meeting/meetingHooks";
import { useGetProjectMembers } from "../../hooks/Project/ProjectMemberHook";
import { useGetEpicsByProject } from "../../hooks/Epic/EpicHook";
import { useGetStoriesByProject } from "../../hooks/Story/StoryHook";
// import CancelSprintPlanningMeetingModal from "../../components/Meeting/CancelSprintPlanningMeetingModal";
import type { SprintPlanningMeeting } from "../../services/Meeting/meetingService";
import ScheduleSprintPlanningModal from "../../components/modals/Meeting/ScheduleSprintPlanningModal";
import CancelSprintPlanningMeetingModal from "../../components/modals/Meeting/CancelSprintPlanningMeetingModal";

// import ScheduleSprintPlanningModal from "../../components/Meeting/ScheduleSprintPlanningModal";

const SprintPlanningMeetingsPage = () => {
    const { projectId } = useParams<{ projectId: string }>();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const [selectedMeeting, setSelectedMeeting] =
        useState<SprintPlanningMeeting | null>(null);
    const [meetingToCancel, setMeetingToCancel] =
        useState<SprintPlanningMeeting | null>(null);
    const currentUser = useSelector(
        (state: RootState) => state.auth.user
    );

    const currentUserId = currentUser
        ? ("id" in currentUser
            ? String(currentUser.id)
            : String(currentUser._id ?? ""))
        : "";

    // Fetch project members
    const {
        data: projectMembersData,
        isLoading: isMembersLoading,
    } = useGetProjectMembers(projectId ?? "");

    const projectMembers = projectMembersData?.members ?? [];

    const currentProjectMember = projectMembers.find(
        (member) =>
            String(member.userId) === currentUserId &&
            member.status === "ACTIVE"
    );

    const isScrumMaster =
        currentProjectMember?.scrumRole === "SCRUM_MASTER";

    // Fetch sprint planning meetings
    const {
        data: meetings,
        isLoading: isMeetingsLoading,
        isError,
    } = useGetMeetingsByProject(projectId ?? "");

    const cancelMeetingMutation =
        useCancelSprintPlanningMeeting(projectId ?? "");

    // Fetch project epics
    const {
        data: epicsData,
    } = useGetEpicsByProject(projectId ?? "", false);

    const epics = epicsData ?? [];

    // Fetch project stories
    const {
        data: storiesData,
    } = useGetStoriesByProject(projectId ?? "", {
        search: "",
        includeArchived: false,
        page: 1,
        limit: 100,
    });

    const allStories = storiesData?.stories ?? [];

    // Only READY stories can be selected for sprint planning
    const readyStories = allStories.filter(
        (story) => story.status === "READY"
    );

    const handleCancelMeeting = () => {
        if (!meetingToCancel) return;

        cancelMeetingMutation.mutate(meetingToCancel.id, {
            onSuccess: () => {
                toast.success(
                    "Sprint Planning meeting cancelled successfully!"
                );
                setMeetingToCancel(null);
            },
            onError: () => {
                toast.error(
                    "Failed to cancel Sprint Planning meeting."
                );
            },
        });
    };
    // Open edit modal
    const handleEditMeeting = (meeting: SprintPlanningMeeting) => {
        setSelectedMeeting(meeting);
        setIsEditModalOpen(true);
    };

    // Close edit modal
    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedMeeting(null);
    };

    if (isMeetingsLoading) {
        return (
            <div className="p-6 text-gray-500">
                Loading Sprint Planning meetings...
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-6 text-red-600">
                Failed to load Sprint Planning meetings.
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">

            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                    Sprint Planning Meetings
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    View scheduled and cancelled Sprint Planning meetings.
                </p>

                {!isMembersLoading && (
                    <p className="mt-1 text-sm text-gray-500">
                        {isScrumMaster
                            ? "You are the Scrum Master of this project."
                            : "You have view-only access to these meetings."}
                    </p>
                )}
            </div>

            {/* Empty State */}
            {!meetings || meetings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
                    <CalendarDays
                        className="mx-auto mb-3 text-gray-400"
                        size={36}
                    />

                    <h2 className="text-lg font-medium text-gray-800">
                        No meetings scheduled
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Sprint Planning meetings for this project will appear here.
                    </p>
                </div>
            ) : (

                /* Meetings List */
                <div className="grid gap-4">
                    {meetings.map((meeting) => (
                        <div
                            key={meeting.id}
                            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">

                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        {meeting.title}
                                    </h2>

                                    <span
                                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${meeting.status === "SCHEDULED"
                                            ? "bg-green-100 text-green-700"
                                            : meeting.status === "CANCELLED"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        {meeting.status}
                                    </span>
                                </div>

                                <div className="text-sm text-gray-500">
                                    {meeting.selectedStoryIds.length} selected
                                    {meeting.selectedStoryIds.length === 1
                                        ? " story"
                                        : " stories"}
                                </div>
                            </div>

                            {/* Meeting Date and Time */}
                            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                    <CalendarDays size={16} />

                                    {new Date(
                                        meeting.meetingDate
                                    ).toLocaleDateString()}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Clock size={16} />

                                    {meeting.meetingTime}
                                </div>
                            </div>

                            {/* Agenda */}
                            <p className="mt-4 whitespace-pre-wrap text-sm text-gray-600">
                                {meeting.agenda}
                            </p>

                            {/* Meeting Link */}
                            {meeting.meetingLink && (
                                <a
                                    href={meeting.meetingLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                                >
                                    <Video size={16} />
                                    Join Meeting
                                </a>
                            )}

                            {/* Scrum Master Actions */}

                            {isScrumMaster &&
                                meeting.status === "SCHEDULED" && (
                                    <div className="mt-5 flex justify-end gap-3 border-t border-gray-100 pt-4">

                                        {/* Edit Button */}
                                        <button
                                            type="button"
                                            onClick={() => handleEditMeeting(meeting)}
                                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                                        >
                                            <Pencil size={15} />
                                            Edit Meeting
                                        </button>

                                        {/* Cancel Button */}
                                        <button
                                            type="button"
                                            onClick={() => setMeetingToCancel(meeting)}
                                            disabled={cancelMeetingMutation.isPending}
                                            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Trash2 size={15} />
                                            Cancel Meeting
                                        </button>

                                    </div>
                                )}

                        </div>
                    ))}
                </div>
            )}

            {/* Edit Meeting Modal */}
            {projectId && (
                <ScheduleSprintPlanningModal
                    isOpen={isEditModalOpen}
                    onClose={handleCloseEditModal}
                    projectId={projectId}
                    readyStories={readyStories}
                    epics={epics}
                    meetingToEdit={selectedMeeting}
                />
            )}

            <CancelSprintPlanningMeetingModal
                isOpen={Boolean(meetingToCancel)}
                meetingTitle={meetingToCancel?.title ?? ""}
                isCancelling={cancelMeetingMutation.isPending}
                onClose={() => setMeetingToCancel(null)}
                onConfirm={handleCancelMeeting}
            />
        </div>
    );
};

export default SprintPlanningMeetingsPage;
