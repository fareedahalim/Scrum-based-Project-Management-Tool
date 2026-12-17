import { AxiosInstance } from "../../axios/axios";
import { API_ROUTES } from "../../constants/apiRoutes";
import type {
    CreateSprintPayload,
    Sprint,
} from "../../types/sprintTypes";
import type { Story } from "../Story/storyService";
import type { SprintReportResponse } from "../../types/sprintReportTypes";

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface SprintBacklogResponse {
    sprint: Sprint;
    stories: Story[];
    totalStoryPoints: number;
    remainingCapacity: number;
}

// Create Sprint
export const createSprint = async (
    projectId: string,
    payload: CreateSprintPayload
): Promise<Sprint> => {
    const response = await AxiosInstance.post<ApiResponse<Sprint>>(
        API_ROUTES.SPRINT.CREATE_SPRINT(projectId),
        payload
    );

    return response.data.data;
};

// Get Sprints by Project
export const getSprintsByProject = async (
    projectId: string
): Promise<Sprint[]> => {
    const response = await AxiosInstance.get<ApiResponse<Sprint[]>>(
        API_ROUTES.SPRINT.GET_SPRINTS_BY_PROJECT(projectId)
    );

    return response.data.data;
};

// Get individual Sprint details
export const getSprintById = async (
    projectId: string,
    sprintId: string
): Promise<Sprint> => {
    const response = await AxiosInstance.get<ApiResponse<Sprint>>(
        API_ROUTES.SPRINT.GET_SPRINT_BY_ID(projectId, sprintId)
    );

    return response.data.data;
};

// Get Sprint Backlog
export const getSprintBacklog = async (
    projectId: string,
    sprintId: string
): Promise<SprintBacklogResponse> => {
    const response = await AxiosInstance.get<
        ApiResponse<SprintBacklogResponse>
    >(
        API_ROUTES.SPRINT.GET_SPRINT_BACKLOG(projectId, sprintId)
    );

    return response.data.data;
};

// Get available Stories for Sprint
export const getAvailableStoriesForSprint = async (
    projectId: string
): Promise<Story[]> => {
    const response = await AxiosInstance.get<ApiResponse<Story[]>>(
        API_ROUTES.SPRINT.GET_AVAILABLE_STORIES_FOR_SPRINT(projectId)
    );

    return response.data.data;
};

// Add Story to Sprint
export const addStoryToSprint = async (
    projectId: string,
    sprintId: string,
    storyId: string
): Promise<Story> => {
    const response = await AxiosInstance.post<ApiResponse<Story>>(
        API_ROUTES.SPRINT.ADD_STORY_TO_SPRINT(
            projectId,
            sprintId,
            storyId
        )
    );

    return response.data.data;
};

// Remove Story from Sprint
export const removeStoryFromSprint = async (
    projectId: string,
    sprintId: string,
    storyId: string
): Promise<Story> => {
    const response = await AxiosInstance.delete<ApiResponse<Story>>(
        API_ROUTES.SPRINT.REMOVE_STORY_FROM_SPRINT(
            projectId,
            sprintId,
            storyId
        )
    );

    return response.data.data;
};

// Start Sprint
export const startSprint = async (
    projectId: string,
    sprintId: string
): Promise<Sprint> => {
    const response = await AxiosInstance.patch<ApiResponse<Sprint>>(
        API_ROUTES.SPRINT.START_SPRINT(projectId, sprintId)
    );

    return response.data.data;
};

// Complete Sprint
export const completeSprint = async (
    projectId: string,
    sprintId: string
): Promise<Sprint> => {
    const response = await AxiosInstance.patch<ApiResponse<Sprint>>(
        API_ROUTES.SPRINT.COMPLETE_SPRINT(projectId, sprintId)
    );

    return response.data.data;
};

// Get Sprint Report
export const getSprintReport = async (
    projectId: string,
    sprintId: string
): Promise<SprintReportResponse> => {
    const response = await AxiosInstance.get<
        ApiResponse<SprintReportResponse>
    >(
        API_ROUTES.SPRINT.GET_SPRINT_REPORT(projectId, sprintId)
    );

    return response.data.data;
};