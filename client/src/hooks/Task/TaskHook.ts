
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import {
    assignTask,
    createComment,
    createTask,
    deleteComment,
    getCommentsByTask,
    getDeveloperTasks,
    getTasksByProject,
    getTasksBySprint,
    getTasksByStory,
    updateComment,
    updateTask,
    updateTaskStatus,
    type AssignTaskPayload,
    type CreateCommentPayload,
    type CreateTaskPayload,
    type DeveloperTask,
    type Task,
    type TaskPriority,
    type UpdateCommentPayload,
    type UpdateTaskPayload,
    type UpdateTaskStatusPayload,
} from "../../services/Task/taskService";

// Get Tasks by Story
export const useGetTasksByStory = (
    projectId: string,
    storyId: string,
) => {
    return useQuery({
        queryKey: ["tasks", projectId, storyId],
        queryFn: () => getTasksByStory(projectId, storyId),
        enabled: Boolean(projectId && storyId),
    });
};

// Get Tasks by Sprint
export const useGetTasksBySprint = (
    projectId: string,
    sprintId: string,
) => {
    return useQuery({
        queryKey: ["tasks-by-sprint", projectId, sprintId],
        queryFn: () => getTasksBySprint(projectId, sprintId),
        enabled: Boolean(projectId && sprintId),
    });
};

// Get all Tasks by Project
export const useGetTasksByProject = (
    projectId: string,
    priority?: TaskPriority,
    enabled = true,
) => {
    return useQuery({
        queryKey: [
            "tasks",
            projectId,
            "project",
            priority ?? "ALL",
        ],

        queryFn: () =>
            getTasksByProject(projectId, priority),

        enabled: Boolean(projectId) && enabled,
    });
};

// Get all Tasks by Project
// export const useGetTasksByProject = (projectId: string) => {
//     return useQuery({
//         queryKey: ["tasks", projectId],
//         queryFn: () => getTasksByProject(projectId),
//         enabled: Boolean(projectId),
//     });
// };

// Update Task Status from Sprint Board
export const useUpdateSprintTaskStatus = (
    projectId: string,
    sprintId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            taskId,
            payload,
        }: {
            taskId: string;
            payload: UpdateTaskStatusPayload;
        }) => updateTaskStatus(projectId, taskId, payload),

        onMutate: async ({ taskId, payload }) => {
            const queryKey = [
                "tasks-by-sprint",
                projectId,
                sprintId,
            ];

            await queryClient.cancelQueries({ queryKey });

            const previousTasks =
                queryClient.getQueryData<Task[]>(queryKey);

            queryClient.setQueryData<Task[]>(queryKey, (oldTasks) =>
                oldTasks?.map((task) =>
                    task._id === taskId
                        ? { ...task, status: payload.status }
                        : task
                )
            );

            return { previousTasks };
        },

        onError: (_error, _variables, context) => {
            if (context?.previousTasks) {
                queryClient.setQueryData(
                    ["tasks-by-sprint", projectId, sprintId],
                    context.previousTasks,
                );
            }
        },

        onSettled: async () => {
            await Promise.all([
                // Refresh Sprint Board
                queryClient.invalidateQueries({
                    queryKey: ["tasks-by-sprint", projectId, sprintId],
                }),

                // Refresh all project and story task queries
                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId],
                }),

                // Refresh Developer My Tasks
                queryClient.invalidateQueries({
                    queryKey: ["developer-tasks"],
                }),
            ]);
        },
    });
};

// Create Task
export const useCreateTask = (
    projectId: string,
    storyId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateTaskPayload) =>
            createTask(projectId, payload),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId, storyId],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId],
                }),
            ]);
        },
    });
};

// Assign Task
export const useAssignTask = (
    projectId: string,
    storyId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: AssignTaskPayload) =>
            assignTask(projectId, payload),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId, storyId],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId],
                }),
            ]);
        },
    });
};

// Update Task
export const useUpdateTask = (
    projectId: string,
    storyId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            taskId,
            payload,
        }: {
            taskId: string;
            payload: UpdateTaskPayload;
        }) => updateTask(projectId, taskId, payload),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId, storyId],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId],
                }),
            ]);
        },
    });
};

// Update Task Status
export const useUpdateTaskStatus = (
    projectId: string,
    storyId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            taskId,
            payload,
        }: {
            taskId: string;
            payload: UpdateTaskStatusPayload;
        }) => updateTaskStatus(projectId, taskId, payload),

        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId, storyId],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["tasks", projectId],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["developer-tasks"],
                }),
            ]);
        },
    });
};

// Comments

// Get Comments by Task
export const useGetCommentsByTask = (
    projectId: string,
    taskId: string,
) => {
    return useQuery({
        queryKey: ["comments", projectId, taskId],
        queryFn: () => getCommentsByTask(projectId, taskId),
        enabled: Boolean(projectId && taskId),
    });
};

// Create Comment
export const useCreateComment = (
    projectId: string,
    taskId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateCommentPayload) =>
            createComment(projectId, taskId, payload),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["comments", projectId, taskId],
            });
        },
    });
};

// Update Comment
export const useUpdateComment = (
    projectId: string,
    taskId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            commentId,
            payload,
        }: {
            commentId: string;
            payload: UpdateCommentPayload;
        }) => updateComment(projectId, taskId, commentId, payload),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["comments", projectId, taskId],
            });
        },
    });
};

// Delete Comment
export const useDeleteComment = (
    projectId: string,
    taskId: string,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (commentId: string) =>
            deleteComment(projectId, taskId, commentId),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ["comments", projectId, taskId],
            });
        },
    });
};

// Get Developer Tasks
export const useGetDeveloperTasks = () => {
    return useQuery<DeveloperTask[]>({
        queryKey: ["developer-tasks"],
        queryFn: getDeveloperTasks,
    });
};
