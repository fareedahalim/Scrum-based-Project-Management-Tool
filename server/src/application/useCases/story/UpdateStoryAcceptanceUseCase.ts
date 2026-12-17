import { inject, injectable } from "tsyringe";

import {
    IUpdateStoryAcceptanceUseCase,
    StoryAcceptanceDecision,
} from "../../interface/story/IUpdateStoryAcceptanceUseCase";

import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";

import { ISocketService } from "../../../domain/interfaces/services/ISocketService";

import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";
import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";

import { StoryStatus } from "../../../domain/enums/StoryStatus";
import { StoryAcceptanceStatus } from "../../../domain/enums/StoryAcceptanceStatus";
import { TaskStatus } from "../../../domain/enums/TaskStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";

@injectable()
export class UpdateStoryAcceptanceUseCase
    implements IUpdateStoryAcceptanceUseCase {

    constructor(
        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,

        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,

        @inject("INotificationRepository")
        private _notificationRepository: INotificationRepository,

        @inject("ISocketService")
        private _socketService: ISocketService,
    ) { }

    async execute(
        projectId: string,
        storyId: string,
        decision: StoryAcceptanceDecision,
        feedback: string | undefined,
        userId: string,
    ): Promise<IStoryEntity> {

        // 1. Validate decision.
        if (decision !== "ACCEPT" && decision !== "REJECT") {
            throw new Error("Invalid acceptance decision.");
        }

        // 2. Find Story.
        const story = await this._storyRepository.findById(storyId);

        if (!story) {
            throw new Error("Story not found.");
        }

        if (story.projectId !== projectId) {
            throw new Error("Story does not belong to this project.");
        }

        if (story.isArchived) {
            throw new Error("Cannot review an archived story.");
        }

        // 3. Verify active Product Owner.
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId,
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.PRODUCT_OWNER
        ) {
            throw new Error(
                "Only the active Product Owner can accept or reject stories.",
            );
        }

        // 4. Story must be completed before acceptance review.
        if (story.status !== StoryStatus.DONE) {
            throw new Error(
                "Only completed stories can be accepted or rejected.",
            );
        }

        // 5. Validate decision.
        let acceptanceStatus: StoryAcceptanceStatus;
        let acceptanceFeedback: string | null;
        let acceptedBy: string | null;
        let acceptedAt: Date | null;

        if (decision === "ACCEPT") {

            const tasks =
                await this._taskRepository.getTasksByStory(storyId);

            if (
                tasks.length === 0 ||
                tasks.some((task) => task.status !== TaskStatus.DONE)
            ) {
                throw new Error(
                    "All tasks must be completed before accepting this story.",
                );
            }

            if (
                story.acceptanceCriteria.length === 0 ||
                story.acceptanceCriteria.some(
                    (criterion) => !criterion.isCompleted,
                )
            ) {
                throw new Error(
                    "All acceptance criteria must be completed before accepting this story.",
                );
            }

            acceptanceStatus = StoryAcceptanceStatus.ACCEPTED;
            acceptanceFeedback = null;
            acceptedBy = userId;
            acceptedAt = new Date();

        } else {

            const trimmedFeedback = feedback?.trim() ?? "";

            if (trimmedFeedback.length < 3) {
                throw new Error(
                    "Please provide feedback explaining why the story was rejected.",
                );
            }

            if (trimmedFeedback.length > 1000) {
                throw new Error(
                    "Rejection feedback cannot exceed 1000 characters.",
                );
            }

            acceptanceStatus = StoryAcceptanceStatus.REJECTED;
            acceptanceFeedback = trimmedFeedback;
            acceptedBy = null;
            acceptedAt = null;
        }

        // 6. Save acceptance decision.
        const updatedStory =
            await this._storyRepository.updateAcceptance(storyId, {
                acceptanceStatus,
                acceptanceFeedback,
                acceptedBy,
                acceptedAt,
                updatedBy: userId,
            });

        if (!updatedStory) {
            throw new Error("Failed to update story acceptance.");
        }

        // 7. Notify active project members.
        const members =
            await this._projectMemberRepository.getMembersByProject(
                projectId,
            );

        const message =
            decision === "ACCEPT"
                ? `The story "${updatedStory.title}" has been accepted by the Product Owner.`
                : `The story "${updatedStory.title}" has been rejected. Feedback: ${acceptanceFeedback}`;

        const activeMembers = members.filter(
            (member) =>
                member.status === ProjectMemberStatus.ACTIVE &&
                member.userId !== userId,
        );

        await Promise.all(
            activeMembers.map(async (member) => {

                const notification =
                    await this._notificationRepository.createNotification({
                        recipientId: member.userId,
                        senderId: userId,
                        eventType:
                            decision === "ACCEPT"
                                ? NotificationEventType.STORY_ACCEPTED
                                : NotificationEventType.STORY_REJECTED, message,
                        resourceId: updatedStory._id,
                        resourceType: NotificationType.STORY,
                        isRead: false,
                        createdAt: new Date(),
                    });

                this._socketService.emitToUser(
                    member.userId,
                    "notification:story-acceptance",
                    notification,
                );
            }),
        );

        return updatedStory;
    }
}