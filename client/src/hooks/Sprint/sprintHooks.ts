
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import {
    createSprint,
    getSprintsByProject,
    getSprintById,
    getSprintBacklog,
    getAvailableStoriesForSprint,
    addStoryToSprint,
    removeStoryFromSprint,
    completeSprint,
    startSprint,
    getSprintReport,
} from "../../services/Sprint/sprintService";

import type { SprintReportResponse } from "../../types/sprintReportTypes";
import type { CreateSprintPayload } from "../../types/sprintTypes";

// Create Sprint
export const useCreateSprint = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateSprintPayload) =>
            createSprint(projectId, payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["sprints", projectId],
            });
        },
    });
};

// Get all Sprints in a Project
export const useGetSprintsByProject = (projectId: string) => {
    return useQuery({
        queryKey: ["sprints", projectId],
        queryFn: () => getSprintsByProject(projectId),
        enabled: Boolean(projectId),
    });
};

// Get individual Sprint details
export const useGetSprintById = (
    projectId: string,
    sprintId: string
) => {
    return useQuery({
        queryKey: ["sprint", projectId, sprintId],
        queryFn: () => getSprintById(projectId, sprintId),
        enabled: Boolean(projectId && sprintId),
    });
};

// Get Sprint Backlog
export const useGetSprintBacklog = (
    projectId: string,
    sprintId: string
) => {
    return useQuery({
        queryKey: ["sprint-backlog", projectId, sprintId],
        queryFn: () => getSprintBacklog(projectId, sprintId),
        enabled: Boolean(projectId && sprintId),
    });
};

// Get Stories available to add to a Sprint
export const useGetAvailableStoriesForSprint = (
    projectId: string
) => {
    return useQuery({
        queryKey: ["available-sprint-stories", projectId],
        queryFn: () => getAvailableStoriesForSprint(projectId),
        enabled: Boolean(projectId),
    });
};

// Add Story to Sprint
export const useAddStoryToSprint = (
    projectId: string,
    sprintId: string
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (storyId: string) =>
            addStoryToSprint(projectId, sprintId, storyId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["sprint-backlog", projectId, sprintId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["available-sprint-stories", projectId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["stories", projectId],
            });
        },
    });
};

// Remove Story from Sprint
export const useRemoveStoryFromSprint = (
    projectId: string,
    sprintId: string
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (storyId: string) =>
            removeStoryFromSprint(projectId, sprintId, storyId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["sprint-backlog", projectId, sprintId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["available-sprint-stories", projectId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["stories", projectId],
            });
        },
    });
};

// Start Sprint

export const useStartSprint = (
    projectId: string,
    sprintId: string
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => startSprint(projectId, sprintId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["sprint", projectId, sprintId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["sprints", projectId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["sprint-backlog", projectId, sprintId],
            });
        },
    });
};


// Complete Sprint
export const useCompleteSprint = (
    projectId: string,
    sprintId: string
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: () => completeSprint(projectId, sprintId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["sprint", projectId, sprintId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["sprints", projectId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["sprint-backlog", projectId, sprintId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["available-sprint-stories", projectId],
            });

            await queryClient.invalidateQueries({
                queryKey: ["stories", projectId],
            });
        },
    });
};

// Get Sprint Report
export const useGetSprintReport = (
    projectId: string,
    sprintId: string
) => {
    return useQuery<SprintReportResponse>({
        queryKey: ["sprint-report", projectId, sprintId],
        queryFn: () => getSprintReport(projectId, sprintId),
        enabled: Boolean(projectId && sprintId),
    });
};
