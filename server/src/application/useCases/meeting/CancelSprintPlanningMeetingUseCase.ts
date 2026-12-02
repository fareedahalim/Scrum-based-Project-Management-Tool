
import { inject, injectable } from "tsyringe";

import { ICancelSprintPlanningMeetingUseCase } from "../../interface/meeting/ICancelSprintPlanningMeetingUseCase";

import { ISprintPlanningMeetingRepository } from "../../../domain/interfaces/repositories/Meeting/ISprintPlanningMeetingRepository";

import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";

import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";

import { ISocketService } from "../../../domain/interfaces/services/ISocketService";

import { AppError } from "../../../shared/errors/AppError";

import {
    MEETING_ERRORS,
    PROJECT_ERRORS,
} from "../../../domain/constants/errorMessages";

import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

import { MeetingStatus } from "../../../domain/enums/MeetingStatus";

import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";

import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";

import { MeetingDTOMapper } from "../../mappers/Meeting/MeetingDTOMapper";

import { GetSprintPlanningMeetingResponseDTO } from "../../dtos/meeting/responseDTOs/GetSprintPlanningMeetingResponseDTO";

@injectable()
export class CancelSprintPlanningMeetingUseCase
    implements ICancelSprintPlanningMeetingUseCase {

    constructor(
        @inject("ISprintPlanningMeetingRepository")
        private _meetingRepository: ISprintPlanningMeetingRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,

        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("INotificationRepository")
        private _notificationRepository: INotificationRepository,

        @inject("ISocketService")
        private _socketService: ISocketService,
    ) { }

    async execute(
        meetingId: string,
        userId: string
    ): Promise<GetSprintPlanningMeetingResponseDTO> {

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

        // 3. Verify assigned Scrum Master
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

        // 4. Only scheduled meetings can be cancelled
        if (meeting.status !== MeetingStatus.SCHEDULED) {
            throw new AppError(
                MEETING_ERRORS.ONLY_SCHEDULED_MEETINGS_CAN_BE_CANCELLED,
                400
            );
        }

        // 5. Update meeting status to CANCELLED
        const cancelledMeeting = await this._meetingRepository.update(
            {
                status: MeetingStatus.CANCELLED,
            },
            meetingId
        );

        if (!cancelledMeeting) {
            throw new AppError(
                MEETING_ERRORS.MEETING_NOT_FOUND,
                404
            );
        }

        // 6. Get project members
        const projectMembers =
            await this._projectMemberRepository.getMembersByProject(
                meeting.projectId
            );

        // 7. Filter active PO, SM and Developers
        const recipients = projectMembers.filter(
            (member) =>
                member.status === ProjectMemberStatus.ACTIVE &&
                (
                    member.scrumRole === ProjectScrumRole.PRODUCT_OWNER ||
                    member.scrumRole === ProjectScrumRole.SCRUM_MASTER ||
                    member.scrumRole === ProjectScrumRole.DEVELOPER
                )
        );

        // 8. Save and emit cancellation notifications
        for (const recipient of recipients) {

            const notification =
                await this._notificationRepository.createNotification({
                    recipientId: recipient.userId,
                    senderId: userId,
                    eventType: NotificationEventType.SPRINT_PLANNING_MEETING_CANCELLED,
                    message: `Sprint Planning meeting "${meeting.title}" for ${project.name} has been cancelled.`,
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

        // 9. Return cancelled meeting
        return MeetingDTOMapper.toMeetingResponseDTO(
            cancelledMeeting
        );
    }
}
