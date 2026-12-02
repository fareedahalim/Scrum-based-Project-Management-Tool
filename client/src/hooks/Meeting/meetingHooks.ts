import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
    cancelSprintPlanningMeeting,
    createSprintPlanningMeeting,
    getMeetingById,
    getMeetingsByProject,
    updateSprintPlanningMeeting,
    type CreateSprintPlanningMeetingPayload,
    type UpdateSprintPlanningMeetingPayload,
} from "../../services/Meeting/meetingService";

export const useCreateSprintPlanningMeeting = (
    projectId: string,
) => {
    return useMutation({
        mutationFn: (payload: CreateSprintPlanningMeetingPayload) =>
            createSprintPlanningMeeting(projectId, payload),
    });
};

// Get meeting by ID
export const useGetMeetingById = (meetingId: string) => {
    return useQuery({
        queryKey: ["meeting", meetingId],
        queryFn: () => getMeetingById(meetingId),
        enabled: !!meetingId,
    });
};

export const useGetMeetingsByProject = (projectId: string) => {
    return useQuery({
        queryKey: ["sprint-planning-meetings", projectId],

        queryFn: () => getMeetingsByProject(projectId),

        enabled: Boolean(projectId),
    });
};

// Update Sprint Planning Meeting
export const useUpdateSprintPlanningMeeting = (
    projectId: string
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            meetingId,
            payload,
        }: {
            meetingId: string;
            payload: UpdateSprintPlanningMeetingPayload;
        }) => updateSprintPlanningMeeting(meetingId, payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["sprint-planning-meetings", projectId],
            });
        },
    });
};

// Cancel Sprint Planning Meeting
export const useCancelSprintPlanningMeeting = (
    projectId: string
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (meetingId: string) =>
            cancelSprintPlanningMeeting(meetingId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["sprint-planning-meetings", projectId],
            });
        },
    });
};