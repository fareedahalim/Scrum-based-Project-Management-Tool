
import { inject, injectable } from "tsyringe";

import { IStartSprintUseCase } from "../../interface/sprint/IStartSprintUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";

import { ISocketService } from "../../../domain/interfaces/services/ISocketService";

import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectStatus } from "../../../domain/enums/ProjectStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { StoryStatus } from "../../../domain/enums/StoryStatus";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";

import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";

import { AppError } from "../../../shared/errors/AppError";
import { PROJECT_ERRORS } from "../../../domain/constants/errorMessages";
import { ISprintEntity } from "../../../domain/entities/Sprint/ISprintEntity";

@injectable()
export class StartSprintUseCase implements IStartSprintUseCase {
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

        // 1. Find the Project.
        const project = await this._projectRepository.findById(projectId);

        const existingActiveSprint = await this._sprintRepository.findActiveSprintByProject(projectId)
        
        if(existingActiveSprint) {
            throw new AppError("start this sprint after the completion of the current active sprint")
        }
        if (!project) {
            throw new AppError(PROJECT_ERRORS.PROJECT_NOT_FOUND, 404);
        }

        // 2. Prevent starting a Sprint in a completed or archived Project.
        if (
            project.status === ProjectStatus.COMPLETED ||
            project.status === ProjectStatus.ARCHIVED
        ) {
            throw new AppError(
                "A Sprint cannot be started in a completed or archived Project.",
                400,
            );
        }


        // 3. Verify the active Scrum Master.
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
                "Only the active Scrum Master of this project can start a Sprint.",
                403,
            );
        }

        // 4. Find the Sprint and verify Project ownership.
        const sprint = await this._sprintRepository.findById(sprintId);

        if (!sprint || sprint.projectId !== projectId) {
            throw new AppError("Sprint not found.", 404);
        }

        // 5. Only PLANNED Sprints can be started.
        if (sprint.status !== SprintStatus.PLANNED) {
            throw new AppError(
                "Only a planned Sprint can be started.",
                400,
            );
        }

        // 6. Validate Sprint Goal.
        if (!sprint.goal || !sprint.goal.trim()) {
            throw new AppError(
                "A valid Sprint Goal is required before starting.",
                400,
            );
        }

        // 7. Check whether another Sprint is already ACTIVE.
        const activeSprint =
            await this._sprintRepository.findActiveSprintByProject(projectId);

        if (activeSprint) {
            throw new AppError(
                "Another Sprint is already active in this project.",
                409,
            );
        }

        // 8. Retrieve Stories assigned to this Sprint.
        const stories =
            await this._storyRepository.getStoriesBySprint(
                projectId,
                sprintId,
            );

        if (stories.length === 0) {
            throw new AppError(
                "Add at least one Story to the Sprint before starting it.",
                400,
            );
        }

        // 9. Revalidate all assigned Stories.
        let totalStoryPoints = 0;

        for (const story of stories) {
            if (story.projectId !== projectId || story.sprintId !== sprintId) {
                throw new AppError(
                    "A Story in this Sprint Backlog has an invalid Project or Sprint assignment.",
                    400,
                );
            }

            if (story.isArchived || story.status !== StoryStatus.READY) {
                throw new AppError(
                    "All Stories must be active and READY before starting the Sprint.",
                    400,
                );
            }

            if (
                story.storyPoints === null ||
                !Number.isInteger(story.storyPoints) ||
                story.storyPoints <= 0
            ) {
                throw new AppError(
                    "All Stories must have valid Story Points before starting the Sprint.",
                    400,
                );
            }

            totalStoryPoints += story.storyPoints;
        }

        // 10. Validate Sprint capacity.
        if (totalStoryPoints > sprint.capacity) {
            throw new AppError(
                `Sprint capacity exceeded. Capacity: ${sprint.capacity} points, assigned: ${totalStoryPoints} points.`,
                400,
            );
        }

        // 11. Start the Sprint.
        const actualStartDate = new Date();

        const startedSprint =
            await this._sprintRepository.startSprint(
                projectId,
                sprintId,
                actualStartDate,
            );

        if (!startedSprint) {
            throw new AppError(
                "Unable to start this Sprint. It may have already been started. Please refresh and try again.",
                409,
            );
        }

        // 12. Move Project from PLANNING to ACTIVE.
        if (project.status === ProjectStatus.PLANNING) {
            const updatedProject =
                await this._projectRepository.updateStatusIfCurrent(
                    projectId,
                    ProjectStatus.PLANNING,
                    ProjectStatus.ACTIVE,
                );

            if (!updatedProject) {
                throw new AppError(
                    "Sprint started, but the Project status could not be updated. Please refresh and contact the administrator.",
                    500,
                );
            }
        }

        // 13. Notify active project members.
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
                    eventType: NotificationEventType.SPRINT_STARTED,
                    message: `Sprint "${startedSprint.name}" has started in project "${project.name}".`,
                    resourceId: sprintId,
                    resourceType: NotificationType.SPRINT,
                    isRead: false,
                    createdAt: new Date(),
                });

            this._socketService.emitToUser(
                recipient.userId,
                "notification:sprint-started",
                notification,
            );
        }

        return startedSprint;
    }
}
