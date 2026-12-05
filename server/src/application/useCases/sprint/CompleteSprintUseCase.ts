
import { inject, injectable } from "tsyringe";

import { ICompleteSprintUseCase } from "../../interface/sprint/ICompleteSprintUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";

import { ISocketService } from "../../../domain/interfaces/services/ISocketService";

import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";

import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";

import { AppError } from "../../../shared/errors/AppError";
import { PROJECT_ERRORS } from "../../../domain/constants/errorMessages";
import { ISprintEntity } from "../../../domain/entities/Sprint/ISprintEntity";

@injectable()
export class CompleteSprintUseCase implements ICompleteSprintUseCase {
    constructor(
        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IProjectRepository")
        private readonly _projectRepository: IProjectRepository,

        @inject("IStoryRepository")
        private readonly _storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository,

        @inject("INotificationRepository")
        private readonly _notificationRepository: INotificationRepository,

        @inject("ISocketService")
        private readonly _socketService: ISocketService,
    ) {}

    async execute(
        projectId: string,
        sprintId: string,
        userId: string,
    ): Promise<ISprintEntity> {

        // 1. Verify the Project exists.
        const project = await this._projectRepository.findById(projectId);

        if (!project) {
            throw new AppError(PROJECT_ERRORS.PROJECT_NOT_FOUND, 404);
        }

        // 2. Verify the active Scrum Master.
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId,
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.SCRUM_MASTER
        ) {
            throw new AppError(
                "Only the active Scrum Master of this project can complete a Sprint.",
                403,
            );
        }

        // 3. Find the Sprint and verify Project ownership.
        const sprint = await this._sprintRepository.findById(sprintId);

        if (!sprint || sprint.projectId !== projectId) {
            throw new AppError("Sprint not found.", 404);
        }

        // 4. Only ACTIVE Sprints can be completed.
        if (sprint.status !== SprintStatus.ACTIVE) {
            throw new AppError(
                "Only an active Sprint can be completed.",
                400,
            );
        }

        // 5. Mark the Sprint as COMPLETED.
        const completedAt = new Date();

        const completedSprint =
            await this._sprintRepository.completeSprint(
                projectId,
                sprintId,
                completedAt,
            );

        if (!completedSprint) {
            throw new AppError(
                "Unable to complete this Sprint. It may have already been completed. Please refresh and try again.",
                409,
            );
        }

        // 6. Release all non-archived Stories from this Sprint.
        // Only sprintId is changed. No other Story fields are modified.
        await this._storyRepository.releaseStoriesFromSprint(
            projectId,
            sprintId,
        );

        // 7. Notify active project members.
        const projectMembers =
            await this._projectMemberRepository.getMembersByProject(projectId);

        const recipients = projectMembers.filter(
            (member) =>
                member.status === ProjectMemberStatus.ACTIVE &&
                (
                    member.scrumRole === ProjectScrumRole.PRODUCT_OWNER ||
                    member.scrumRole === ProjectScrumRole.SCRUM_MASTER ||
                    member.scrumRole === ProjectScrumRole.DEVELOPER
                ),
        );

        for (const recipient of recipients) {
            const notification =
                await this._notificationRepository.createNotification({
                    recipientId: recipient.userId,
                    senderId: userId,
                    eventType: NotificationEventType.SPRINT_COMPLETED,
                    message: `Sprint "${completedSprint.name}" has been completed in project "${project.name}".`,
                    resourceId: sprintId,
                    resourceType: NotificationType.SPRINT,
                    isRead: false,
                    createdAt: new Date(),
                });

            this._socketService.emitToUser(
                recipient.userId,
                "notification:sprint-completed",
                notification,
            );
        }

        return completedSprint;
    }
}
