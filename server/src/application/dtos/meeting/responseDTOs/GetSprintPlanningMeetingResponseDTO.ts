import { MeetingStatus } from "../../../../domain/enums/MeetingStatus";

export interface GetSprintPlanningMeetingResponseDTO {
    id: string;
    projectId: string;
    title: string;
    meetingDate: Date;
    meetingTime: string;
    agenda: string;
    meetingLink: string | null;
    selectedStoryIds: string[];
    status: MeetingStatus;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}