import { inject, injectable } from "tsyringe";
import { IUpdateSprintPlanningMeetingUseCase } from "../../interface/meeting/IUpdateSprintPlanningMeetingUseCase";
import { ISprintPlanningMeetingRepository } from "../../../domain/interfaces/repositories/Meeting/ISprintPlanningMeetingRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { UpdateSprintPlanningDTO } from "../../dtos/meeting/requestDTOs/UpdateSprintPlanningMeetingDTO";
import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";
import { AppError } from "../../../shared/errors/AppError";
import { MEETING_ERRORS, PROJECT_ERRORS, STORY_ERRORS } from "../../../domain/constants/errorMessages";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { StoryStatus } from "../../../domain/enums/StoryStatus";
import { MeetingDTOMapper } from "../../mappers/Meeting/MeetingDTOMapper";
import { MeetingStatus } from "../../../domain/enums/MeetingStatus";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";
import { ISocketService } from "../../../domain/interfaces/services/ISocketService";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";
import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";

@injectable()
export class UpdateSprintPlanningMeetingUseCase implements IUpdateSprintPlanningMeetingUseCase {
    constructor(
        @inject('ISprintPlanningMeetingRepository')
        private _meetingRepository: ISprintPlanningMeetingRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,

        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("INotificationRepository")
        private _notificationRepository: INotificationRepository,

        @inject("ISocketService")
        private _socketService: ISocketService,

    ) { }
    async execute(meetingId: string, dto: UpdateSprintPlanningDTO, userId: string): Promise<GetSprintPlanningMeetingResponseDTO> {


        // 1. Find meeting
        const meeting = await this._meetingRepository.findById(meetingId);

        if (!meeting) {
            throw new AppError(
                MEETING_ERRORS.MEETING_NOT_FOUND,
                404
            );
        }

        // 2. Verify project exists
        const project = await this._projectRepository.findById(
            meeting.projectId
        );

        if (!project) {
            throw new AppError(
                PROJECT_ERRORS.PROJECT_NOT_FOUND,
                404
            );
        }
        const meetingDateString = new Date(dto.meetingDate)
            .toISOString()
            .slice(0, 10);

        const todayString = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date());

        if (Number.isNaN(new Date(dto.meetingDate).getTime())) {
            throw new AppError("Invalid meeting date", 400);
        }

        if (meetingDateString < todayString) {
            throw new AppError("Meeting date cannot be in the past", 400);
        }
        // 3. Verify assigned active Scrum Master
        const membership = await this._projectMemberRepository.findMembership(
            meeting.projectId,
            userId
        );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.SCRUM_MASTER
        ) {
            throw new AppError(
                MEETING_ERRORS.SCRUM_MASTER_CAN_SCHEDULE_MEETING,
                403
            );
        }

        // 4. Only scheduled meetings can be updated
        if (meeting.status !== MeetingStatus.SCHEDULED) {
            throw new AppError(
                MEETING_ERRORS.SCHEDULED_MEETING_ONLY_UPDATED,
                400
            );
        }

        // 5. At least one story must be selected
        if (dto.selectedStoryIds.length === 0) {
            throw new AppError(
                STORY_ERRORS.SELECT_AT_LEAST_ONE,
                400
            );
        }


        for (const storyId of dto.selectedStoryIds) {
            const story = await this._storyRepository.findById(storyId);

            if (!story) {
                throw new AppError(STORY_ERRORS.STORY_NOT_FOUND, 404);
            }

            if (story.projectId !== meeting.projectId) {
                throw new AppError(
                    STORY_ERRORS.SELECTED_STORY_NOT_BELONGS_TO_PROJECT,
                    400
                );
            }

            if (
                story.status !== StoryStatus.READY ||
                story.isArchived
            ) {
                throw new AppError(
                    STORY_ERRORS.ONLY_ACTIVE_READY_STORY_SELECTED,
                    400
                );
            }
        }

        const updatedMeeting = {
            title: dto.title,
            meetingDate: dto.meetingDate,
            meetingTime: dto.meetingTime,
            agenda: dto.agenda,
            meetingLink: dto.meetingLink,
            selectedStoryIds: dto.selectedStoryIds,
        }

        const hasChanges =
            meeting.title !== updatedMeeting.title ||
            meeting.meetingDate.getTime() !==
            new Date(updatedMeeting.meetingDate).getTime() ||
            meeting.meetingTime !== updatedMeeting.meetingTime ||
            meeting.agenda !== updatedMeeting.agenda ||
            meeting.meetingLink !== updatedMeeting.meetingLink ||
            JSON.stringify([...meeting.selectedStoryIds].sort()) !==
            JSON.stringify([...updatedMeeting.selectedStoryIds].sort());

        if (!hasChanges) {
            return MeetingDTOMapper.toMeetingResponseDTO(meeting);
        }

        const updated = await this._meetingRepository.update(
            updatedMeeting,
            meetingId
        );

        if (!updated) {
            throw new AppError(MEETING_ERRORS.MEETING_NOT_FOUND, 404);
        }

        // Get project members
        const projectMembers =
            await this._projectMemberRepository.getMembersByProject(
                meeting.projectId
            );

        // Notify active PO, SM and Developers
        const recipients = projectMembers.filter(
            (member) =>
                member.status === ProjectMemberStatus.ACTIVE &&
                (
                    member.scrumRole === ProjectScrumRole.PRODUCT_OWNER ||
                    member.scrumRole === ProjectScrumRole.SCRUM_MASTER ||
                    member.scrumRole === ProjectScrumRole.DEVELOPER
                )
        );

        // Save and emit notifications
        for (const recipient of recipients) {
            const notification =
                await this._notificationRepository.createNotification({
                    recipientId: recipient.userId,
                    senderId: userId,
                    eventType: NotificationEventType.SPRINT_PLANNING_MEETING_UPDATED,
                    message: `Sprint Planning meeting for ${project.name} has been updated. New schedule: ${new Date(updated.meetingDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                    })} at ${updated.meetingTime}.`,
                    resourceId: meetingId,
                    resourceType: NotificationType.MEETING,
                    isRead: false,
                    createdAt: new Date(),
                });

            this._socketService.emitToUser(
                recipient.userId,
                "notification:sprint-planning-meeting",
                notification
            );
        }

        return MeetingDTOMapper.toMeetingResponseDTO(updated);

    }

}
