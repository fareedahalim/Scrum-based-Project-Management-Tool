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

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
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

export const getMeetingsByProject = async (
    projectId: string
): Promise<SprintPlanningMeeting[]> => {
    const response = await AxiosInstance.get<
        ApiResponse<SprintPlanningMeeting[]>
    >(
        API_ROUTES.MEETING.GET_MEETINGS_BY_PROJECT(projectId)
    );

    return response.data.data;
};
export interface UpdateSprintPlanningMeetingPayload {
    title: string;
    meetingDate: string | Date;
    meetingTime: string;
    agenda: string;
    meetingLink?: string;
    selectedStoryIds: string[];
}

export const updateSprintPlanningMeeting = async (
    meetingId: string,
    payload: UpdateSprintPlanningMeetingPayload
): Promise<SprintPlanningMeeting> => {
    const response = await AxiosInstance.patch<
        ApiResponse<SprintPlanningMeeting>
    >(
API_ROUTES.MEETING.UPDATE_SPRINT_PLANNING_MEETING(meetingId),
        payload
    );

    return response.data.data;
};

// Cancel Sprint Planning Meeting
export const cancelSprintPlanningMeeting = async (
    meetingId: string
): Promise<SprintPlanningMeeting> => {
    const response = await AxiosInstance.patch(
        API_ROUTES.MEETING.CANCEL_SPRINT_PLANNING_MEETING(meetingId),
        {}
    );

    return response.data.data;
};