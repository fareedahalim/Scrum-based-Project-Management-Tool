export const FRONTEND_ROUTES = {
    LANDING: '/',
    SIGNUP: '/signup',
    LOGIN: '/login',
    GOOGLE_CALLBACK: "/auth/google/callback",

    FORGOT_PASSWORD: "/forgot-password",
    VERIFY_RESET_OTP: "/verify-reset-otp",
    RESET_PASSWORD: "/reset-password",


    USER: '/users',


    ORGANIZATION_SETUP: "/organization/setup",
    DASHBOARD: '/dashboard',
    MY_TASKS: "/my-tasks",
    SPRINT_BOARD: "/sprint-board",

    INVITATIONS: "/invitations",
    ACCEPT_INVITATION: "/invite/:token",

    TEAMS: "/teams",
    TEAM_DETAILED_PAGE: "/teams/:teamId",
    MY_TEAM: "/my-team",

    PROJECTS: "/projects",
    PROJECT_DETAILS: "/projects/:projectId",
    MEETING_DETAILS: "/projects/:projectId/meetings/:meetingId",
    SPRINT_PLANNING_MEETINGS: "/projects/:projectId/sprint-planning",
    EDIT_PROJECT: '/projects/:projectId/edit',


    PRODUCT_BACKLOG: "/projects/:projectId/backlog",
    BACKLOG_REVIEW: "/projects/:projectId/backlog/review",
    STORY_BACKLOG: "/projects/:projectId/stories",

    SPRINTS: "/projects/:projectId/sprints",
    SPRINT_DETAILS: "/projects/:projectId/sprints/:sprintId",
    SPRINT_REPORT: "/projects/:projectId/sprints/:sprintId/report",




    NOTIFICATIONS: "/notifications",
    SETTINGS: "/settings",


} 