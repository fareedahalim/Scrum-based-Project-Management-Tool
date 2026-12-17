export const ROUTES = {
    AUTH: {
        REGISTER: "/register",
        VERIFY_EMAIL: "/verify-email",
        RESEND_OTP: "/resend-otp",
        LOGIN: "/login",
        REFRESH_TOKEN: "/refresh-token",
        FORGOT_PASSWORD: "/forgot-password",
        VERIFY_RESET_OTP: "/verify-reset-otp",
        RESET_PASSWORD: "/reset-password",
        GOOGLE: "/google",
        GOOGLE_CALLBACK: "/google/callback",
        LOGOUT: "/logout"

    },

    ORGANIZATION: {
        SETUP: "/setup",
        GET: "/",
        UPDATE: "/",
    },

    USER: {
        GET_ALL: "/",
        GET_BY_ID: "/:userId",
        UPDATE: "/:userId",
        ACTIVATE: "/:userId/activate",
        DEACTIVATE: "/:userId/deactivate"
    },

    INVITATION: {
        CREATE_INVITATION: "/",
        ACCEPT_INVITATION: "/accept",
        GET_INVITATIONS: "/",
        RESEND_INVITATION: "/:id/resend",
        CANCEL_INVITATION: "/:id/cancel",
    },

    TEAM: {
        CREATE_TEAM: "/",
        GET_TEAMS: "/",
        GET_TEAM_BY_ID: "/:teamId",
        UPDATE_TEAM: "/:teamId",
        ADD_TEAM_MEMBER: "/:teamId/members",
        REMOVE_TEAM_MEMBER: "/:teamId/members/:userId",
        CHANGE_TEAM_LEAD: "/:teamId/lead",
        GET_TEAM_MEMBERS: "/:teamId/members",
        GET_AVAILABLE_MEMBERS: "/available-members",
        DELETE_TEAM: "/:teamId",
        GET_MY_TEAM: "/my-team",
    },


    PROJECT: {
        CREATE_PROJECT: "/",
        GET_PROJECTS: "/",
        GET_PROJECT_BY_ID: "/:projectId",
        UPDATE_PROJECT: "/:projectId",
        ARCHIVE_PROJECT: "/:projectId/archive",
        GET_PROJECT_MEMBERS: "/:projectId/members",
        ADD_PROJECT_MEMBERS: "/:projectId/members",
        UPDATE_SCRUM_ROLE: "/:projectId/members/:userId",
        REMOVE_PROJECT_MEMBER: "/:projectId/members/:userId",
        GET_AVAILABLE_MEMBERS: "/:projectId/available-members",

    },

    STORY: {
        CREATE_STORY: "/projects/:projectId/stories",
        GET_STORIES_BY_PROJECT: "/projects/:projectId/stories",
        GET_STORIES_BY_EPIC: "/projects/:projectId/epics/:epicId/stories",
        UPDATE_STORY: "/projects/:projectId/stories/:storyId",
        ARCHIVE_STORY: "/projects/:projectId/stories/:storyId/archive",
        GET_STORY_BY_ID: "/stories/:storyId",
        UPDATE_STORY_ACCEPTANCE:
            "/projects/:projectId/stories/:storyId/acceptance",

        UPDATE_STORY_ACCEPTANCE_Criterion: "/projects/:projectId/stories/:storyId/acceptance-criteria/:criterionId",


    },

    EPIC: {
        CREATE_EPIC: "/projects/:projectId/epics",
        GET_EPICS_BY_PROJECT: "/projects/:projectId/epics",
        UPDATE_EPIC: "/projects/:projectId/epics/:epicId",
        ARCHIVE_EPIC: "/projects/:projectId/epics/:epicId/archive",
    },

    NOTIFICATION: {
        GET_NOTIFICATIONS: "/",
        MARK_AS_READ: "/:notificationId/read",
        MARK_ALL_AS_READ: "/read-all",

    },

    MEETING: {
        CREATE_SPRINT_PLANNING_MEETING: "/projects/:projectId/meetings/sprint-planning",
        GET_MEETING_BY_ID: "/meetings/:meetingId",
        GET_MEETINGS_BY_PROJECT: "/projects/:projectId/meetings/sprint-planning",
        UPDATE_SPRINT_PLANNING_MEETING: '/meetings/:meetingId',
        CANCEL_SPRINT_PLANNING_MEETING: "/meetings/:meetingId/cancel",
    },
    SPRINT: {
        CREATE_SPRINT: "/:projectId/sprints",
        GET_SPRINTS_BY_PROJECT: "/:projectId/sprints",
        GET_SPRINT_BY_ID: "/:projectId/sprints/:sprintId",

        GET_SPRINT_BACKLOG: "/:projectId/sprints/:sprintId/backlog",

        GET_AVAILABLE_STORIES_FOR_SPRINT:
            "/:projectId/sprints/available-stories",

        ADD_STORY_TO_SPRINT:
            "/:projectId/sprints/:sprintId/backlog/:storyId",

        REMOVE_STORY_FROM_SPRINT:
            "/:projectId/sprints/:sprintId/backlog/:storyId",

        START_SPRINT: "/:projectId/sprints/:sprintId/start",

        COMPLETE_SPRINT: "/:projectId/sprints/:sprintId/complete",

        GET_SPRINT_REPORT: "/:projectId/sprints/:sprintId/report",
    },


    TASK: {
        CREATE_TASK: "/:projectId/tasks",
        GET_TASKS_BY_STORY: "/:projectId/stories/:storyId/tasks",
        GET_TASKS_BY_SPRINT: "/:projectId/sprints/:sprintId/tasks",
        GET_TASKS_BY_PROJECT: "/:projectId/tasks",
        ASSIGN_TASK: "/:projectId/tasks/assign",
        UPDATE_TASK: "/:projectId/tasks/:taskId",
        UPDATE_TASK_STATUS: "/:projectId/tasks/:taskId/status",
        GET_DEVELOPER_TASKS: "/my-tasks",
        // Comments
        CREATE_COMMENT: "/:projectId/tasks/:taskId/comments",
        GET_COMMENTS: "/:projectId/tasks/:taskId/comments",
        UPDATE_COMMENT: "/:projectId/tasks/:taskId/comments/:commentId",
        DELETE_COMMENT: "/:projectId/tasks/:taskId/comments/:commentId",
    },



}