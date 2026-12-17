export const API_ROUTES = {
    AUTH: {
        REGISTER: "/auth/register",
        VERIFY_EMAIL: "/auth/verify-email",
        RESEND_OTP: "/auth/resend-otp",
        LOGIN: "/auth/login",
        GOOGLE: "/auth/google",
        REFRESH_TOKEN: "/auth/refresh-token",
        FORGOT_PASSWORD: "/auth/forgot-password",
        VERIFY_RESET_OTP: "/auth/verify-reset-otp",
        RESET_PASSWORD: "/auth/reset-password",
        LOGOUT: "/auth/logout",
    },

    ORGANIZATION: {
        CREATE: '/organization/setup',
        GET: '/organization/',
        UPDATE: '/organization',
    },

    USER: {
        GET_ALL: '/users',
        GET_BY_ID: (userId: string) => `/users/${userId}`,
        UPDATE: (userId: string) => `/users/${userId}`,
        ACTIVATE: (userId: string) => `/users/${userId}/activate`,
        DEACTIVATE: (userId: string) => `/users/${userId}/deactivate`,

    },

    INVITATION: {
        CREATE_INVITATION: "/invitations",
        GET_INVITATIONS: "/invitations",
        ACCEPT_INVITATION: "/invitations/accept",
        RESEND_INVITATION: (id: string) =>
            `/invitations/${id}/resend`,
        CANCEL_INVITATION: (id: string) =>
            `/invitations/${id}/cancel`,
    },

    TEAM: {
        CREATE_TEAM: "/teams",
        GET_TEAMS: "/teams",
        GET_MY_TEAM: "/teams/my-team",
        GET_TEAM_BY_ID: (teamId: string) => `/teams/${teamId}`,
        UPDATE_TEAM: (teamId: string) => `/teams/${teamId}`,
        ADD_TEAM_MEMBER: (teamId: string) => `/teams/${teamId}/members`,
        REMOVE_TEAM_MEMBER: (
            teamId: string,
            userId: string
        ) => `/teams/${teamId}/members/${userId}`,
        CHANGE_TEAM_LEAD: (teamId: string) => `/teams/${teamId}/lead`,
        GET_TEAM_MEMBERS: (teamId: string) =>
            `/teams/${teamId}/members`,

        GET_AVAILABLE_TEAM_MEMBERS: "/teams/available-members",
        DELETE_TEAM: (teamId: string) => `/teams/${teamId}`,
    },


    PROJECT: {
        CREATE_PROJECT: "/projects",
        GET_PROJECTS: "/projects",
        GET_PROJECT_BY_ID: (projectId: string) =>
            `/projects/${projectId}`,
        UPDATE_PROJECT: (projectId: string) =>
            `/projects/${projectId}`,
        ARCHIVE_PROJECT: (projectId: string) =>
            `/projects/${projectId}/archive`,

        GET_PROJECT_MEMBERS: (projectId: string) =>
            `/projects/${projectId}/members`,
        ADD_PROJECT_MEMBERS: (projectId: string) =>
            `/projects/${projectId}/members`,
        UPDATE_SCRUM_ROLE: (
            projectId: string,
            userId: string
        ) => `/projects/${projectId}/members/${userId}`,
        REMOVE_PROJECT_MEMBER: (
            projectId: string,
            userId: string
        ) => `/projects/${projectId}/members/${userId}`,
        GET_AVAILABLE_MEMBERS: (projectId: string) =>
            `/projects/${projectId}/available-members`,
    },

    EPIC: {
        CREATE_EPIC: (projectId: string) =>
            `/projects/${projectId}/epics`,

        GET_EPICS_BY_PROJECT: (projectId: string) =>
            `/projects/${projectId}/epics`,

        UPDATE_EPIC: (projectId: string, epicId: string) =>
            `/projects/${projectId}/epics/${epicId}`,

        ARCHIVE_EPIC: (projectId: string, epicId: string) =>
            `/projects/${projectId}/epics/${epicId}/archive`,
    },


    STORY: {
        CREATE_STORY: (projectId: string) =>
            `/projects/${projectId}/stories`,

        GET_STORIES_BY_PROJECT: (projectId: string) =>
            `/projects/${projectId}/stories`,

        GET_STORIES_BY_EPIC: (
            projectId: string,
            epicId: string
        ) => `/projects/${projectId}/epics/${epicId}/stories`,

        UPDATE_STORY: (
            projectId: string,
            storyId: string
        ) => `/projects/${projectId}/stories/${storyId}`,

        ARCHIVE_STORY: (
            projectId: string,
            storyId: string
        ) => `/projects/${projectId}/stories/${storyId}/archive`,

        GET_STORY_BY_ID: (storyId: string) =>
            `/stories/${storyId}`,

        UPDATE_STORY_ACCEPTANCE: (projectId: string, storyId: string) =>
            `/projects/${projectId}/stories/${storyId}/acceptance`,

        UPDATE_ACCEPTANCE_CRITERION: (
            projectId: string,
            storyId: string,
            criterionId: string,
        ) =>
            `/projects/${projectId}/stories/${storyId}/acceptance-criteria/${criterionId}`,
    },

    NOTIFICATION: {
        GET_NOTIFICATIONS: "/notifications/",
        MARK_AS_READ: (notificationId: string) =>
            `/notifications/${notificationId}/read`,
        MARK_ALL_AS_READ: "/notifications/read-all",
    },

    MEETING: {
        CREATE_SPRINT_PLANNING_MEETING: (projectId: string) =>
            `/projects/${projectId}/meetings/sprint-planning`,

        GET_MEETING_BY_ID: (meetingId: string) =>
            `/meetings/${meetingId}`,

        GET_MEETINGS_BY_PROJECT: (projectId: string) =>
            `/projects/${projectId}/meetings/sprint-planning`,

        UPDATE_SPRINT_PLANNING_MEETING: (meetingId: string) =>
            `/meetings/${meetingId}`,

        CANCEL_SPRINT_PLANNING_MEETING: (meetingId: string) =>
            `/meetings/${meetingId}/cancel`,
    },

    SPRINT: {
        CREATE_SPRINT: (projectId: string) =>
            `/projects/${projectId}/sprints`,

        GET_SPRINTS_BY_PROJECT: (projectId: string) =>
            `/projects/${projectId}/sprints`,

        GET_SPRINT_BY_ID: (
            projectId: string,
            sprintId: string
        ) => `/projects/${projectId}/sprints/${sprintId}`,

        GET_SPRINT_BACKLOG: (
            projectId: string,
            sprintId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/backlog`,

        GET_AVAILABLE_STORIES_FOR_SPRINT: (projectId: string) =>
            `/projects/${projectId}/sprints/available-stories`,

        ADD_STORY_TO_SPRINT: (
            projectId: string,
            sprintId: string,
            storyId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/backlog/${storyId}`,

        REMOVE_STORY_FROM_SPRINT: (
            projectId: string,
            sprintId: string,
            storyId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/backlog/${storyId}`,


        START_SPRINT: (
            projectId: string,
            sprintId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/start`,

        COMPLETE_SPRINT: (
            projectId: string,
            sprintId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/complete`,

        GET_SPRINT_REPORT: (
            projectId: string,
            sprintId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/report`,
    },


    TASK: {
        CREATE_TASK: (projectId: string) =>
            `/projects/${projectId}/tasks`,

        GET_DEVELOPER_TASKS: "/projects/my-tasks",

        GET_TASKS_BY_STORY: (
            projectId: string,
            storyId: string
        ) => `/projects/${projectId}/stories/${storyId}/tasks`,

        GET_TASKS_BY_SPRINT: (
            projectId: string,
            sprintId: string
        ) => `/projects/${projectId}/sprints/${sprintId}/tasks`,

        GET_TASKS_BY_PROJECT: (projectId: string) =>
            `/projects/${projectId}/tasks`,

        ASSIGN_TASK: (projectId: string) =>
            `/projects/${projectId}/tasks/assign`,

        UPDATE_TASK: (
            projectId: string,
            taskId: string
        ) => `/projects/${projectId}/tasks/${taskId}`,

        UPDATE_TASK_STATUS: (
            projectId: string,
            taskId: string
        ) => `/projects/${projectId}/tasks/${taskId}/status`,


        // Comments
        CREATE_COMMENT: (
            projectId: string,
            taskId: string
        ) => `/projects/${projectId}/tasks/${taskId}/comments`,

        GET_COMMENTS: (
            projectId: string,
            taskId: string
        ) => `/projects/${projectId}/tasks/${taskId}/comments`,

        UPDATE_COMMENT: (
            projectId: string,
            taskId: string,
            commentId: string
        ) => `/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,

        DELETE_COMMENT: (
            projectId: string,
            taskId: string,
            commentId: string
        ) => `/projects/${projectId}/tasks/${taskId}/comments/${commentId}`,
    },




}