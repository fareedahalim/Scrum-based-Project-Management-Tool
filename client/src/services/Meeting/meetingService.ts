import { AxiosInstance } from "../../axios/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

export interface CreateSprintPlanningMeetingPayload {
    title: string;
    meetingDate: string;
    meetingTime: string;
    agenda: string;
    meetingLink?: string;
    selectedStoryIds: string[];
}

export interface SprintPlanningMeeting {
    id: string;
    projectId: string;
    title: string;
    meetingDate: string;
    meetingTime: string;
    agenda: string;
    meetingLink: string | null;
    selectedStoryIds: string[];
    status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export const createSprintPlanningMeeting = async (
    projectId: string,
    payload: CreateSprintPlanningMeetingPayload,
): Promise<string> => {
    const response = await AxiosInstance.post(
        API_ROUTES.MEETING.CREATE_SPRINT_PLANNING_MEETING(projectId),
        payload,
    );

    return response.data.data;
};

// Get meeting by ID
export const getMeetingById = async (
    meetingId: string,
): Promise<SprintPlanningMeeting> => {
    const response = await AxiosInstance.get(
        API_ROUTES.MEETING.GET_MEETING_BY_ID(meetingId),
    );

    return response.data.data;
};