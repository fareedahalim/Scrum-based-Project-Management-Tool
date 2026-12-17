

export type NotificationEventType =
    | "STORY_READY"
    | "SPRINT_PLANNING_MEETING"
    | "TASK_ASSIGNED"
    | "TASK_SUBMITTED_FOR_REVIEW"
    | "TASK_REVIEW_APPROVED"
    | "TASK_CHANGES_REQUESTED";

export type NotificationResourceType =
    | "STORY"
    | "MEETING"
    | "SPRINT"
    | "TASK";

export interface Notification {
    _id: string;
    recipientId: string;
    senderId?: string;
    eventType: NotificationEventType;
    message: string;
    resourceId?: string;
    resourceType?: NotificationResourceType;
    isRead: boolean;
    createdAt: string;
}

export interface NotificationResponse {
    notifications: Notification[];
    unreadCount: number;
}


// export type NotificationEventType = "STORY_READY";

// export type NotificationResourceType = "STORY";

// export interface Notification {
//     _id: string;
//     recipientId: string;
//     senderId?: string;
//     eventType: NotificationEventType;
//     message: string;
//     resourceId?: string;
//     resourceType?: NotificationResourceType;
//     isRead: boolean;
//     createdAt: string;
// }

// export interface NotificationResponse {
//     notifications: Notification[];
//     unreadCount: number;
// }