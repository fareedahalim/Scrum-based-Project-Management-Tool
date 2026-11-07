import { useMutation, useQuery } from "@tanstack/react-query";

import {
    createSprintPlanningMeeting,
    getMeetingById,
    type CreateSprintPlanningMeetingPayload,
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