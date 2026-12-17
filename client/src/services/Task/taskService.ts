
import { AxiosInstance } from "../../axios/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

export type TaskStatus =
    | "TO DO"
    | "IN PROGRESS"
    | "REVIEW"
    | "BLOCKED"
    | "DONE";

export type TaskPriority =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";

export interface Task {
    _id: string;
    storyId: string;
    title: string;
    description: string;
    assignedTo: string | null;
    status: TaskStatus;
    reviewFeedback: string | null;
    priority: TaskPriority;
    estimatedHours: number | null;
    dueDate: string | null;
    createdBy: string;
    updatedBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface DeveloperTask {
    _id: string;
    title: string;
    description: string;
    status: TaskStatus;
    reviewFeedback: string | null;
    priority: TaskPriority;
    estimatedHours: number | null;
    dueDate: string | null;
    assignedTo: string;
    createdAt: string;
    updatedAt: string;

    story: {
        _id: string;
        key: string;
        title: string;
    };

    project: {
        _id: string;
        name: string;
        key: string;
    };

    sprint: {
        _id: string;
        name: string;
        startDate: string;
        endDate: string;
    } | null;
}


export interface Comment {
    _id: string;
    taskId: string;
    userId: string;
    content: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateCommentPayload {
    content: string;
}

export interface UpdateCommentPayload {
    content: string;
}

export interface CreateTaskPayload {
    storyId: string;
    title: string;
    description: string;
    priority?: TaskPriority;
    estimatedHours?: number | null;
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    priority?: TaskPriority;
    estimatedHours?: number | null;
}

export interface AssignTaskPayload {
    taskId: string;
    developerId: string;
}

export interface UpdateTaskStatusPayload {
    status: TaskStatus;
    feedback?: string;
}

export const createTask = async (
    projectId: string,
    payload: CreateTaskPayload,
): Promise<Task> => {
    const response = await AxiosInstance.post(
        API_ROUTES.TASK.CREATE_TASK(projectId),
        payload,
    );

    return response.data.data;
};

export const getTasksByStory = async (
    projectId: string,
    storyId: string,
): Promise<Task[]> => {
    const response = await AxiosInstance.get(
        API_ROUTES.TASK.GET_TASKS_BY_STORY(projectId, storyId),
    );

    return response.data.data;
};

export const getTasksBySprint = async (
    projectId: string,
    sprintId: string,
): Promise<Task[]> => {
    const response = await AxiosInstance.get(
        API_ROUTES.TASK.GET_TASKS_BY_SPRINT(projectId, sprintId),
    );

    return response.data.data;
};

export const getTasksByProject = async (
    projectId: string,
    priority?: TaskPriority,
): Promise<Task[]> => {
    const response = await AxiosInstance.get(
        API_ROUTES.TASK.GET_TASKS_BY_PROJECT(projectId),
        {
            params: {
                priority,
            }
        }
    );

    return response.data.data;
};

export const assignTask = async (
    projectId: string,
    payload: AssignTaskPayload,
): Promise<Task> => {
    const response = await AxiosInstance.patch(
        API_ROUTES.TASK.ASSIGN_TASK(projectId),
        payload,
    );

    return response.data.data;
};

export const updateTask = async (
    projectId: string,
    taskId: string,
    payload: UpdateTaskPayload,
): Promise<Task> => {
    const response = await AxiosInstance.patch(
        API_ROUTES.TASK.UPDATE_TASK(projectId, taskId),
        payload,
    );

    return response.data.data;
};

export const updateTaskStatus = async (
    projectId: string,
    taskId: string,
    payload: UpdateTaskStatusPayload,
): Promise<Task> => {
    const response = await AxiosInstance.patch(
        API_ROUTES.TASK.UPDATE_TASK_STATUS(projectId, taskId),
        payload,
    );

    return response.data.data;
};


export const createComment = async (
    projectId: string,
    taskId: string,
    payload: CreateCommentPayload,
): Promise<Comment> => {
    const response = await AxiosInstance.post(
        API_ROUTES.TASK.CREATE_COMMENT(projectId, taskId),
        payload,
    );

    return response.data.data;
};

export const getCommentsByTask = async (
    projectId: string,
    taskId: string,
): Promise<Comment[]> => {
    const response = await AxiosInstance.get(
        API_ROUTES.TASK.GET_COMMENTS(projectId, taskId),
    );

    return response.data.data;
};

export const updateComment = async (
    projectId: string,
    taskId: string,
    commentId: string,
    payload: UpdateCommentPayload,
): Promise<Comment> => {
    const response = await AxiosInstance.patch(
        API_ROUTES.TASK.UPDATE_COMMENT(projectId, taskId, commentId),
        payload,
    );

    return response.data.data;
};

export const deleteComment = async (
    projectId: string,
    taskId: string,
    commentId: string,
): Promise<null> => {
    const response = await AxiosInstance.delete(
        API_ROUTES.TASK.DELETE_COMMENT(projectId, taskId, commentId),
    );

    return response.data.data;
};

export const getDeveloperTasks = async (): Promise<DeveloperTask[]> => {
    const response = await AxiosInstance.get(
        API_ROUTES.TASK.GET_DEVELOPER_TASKS,
    );

    return response.data.data;
};
