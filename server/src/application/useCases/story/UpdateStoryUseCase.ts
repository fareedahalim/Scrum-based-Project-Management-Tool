
import { inject, injectable } from "tsyringe";

import { IUpdateStoryUseCase } from "../../interface/story/IUpdateStoryUseCase";

import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { IEpicRepository } from "../../../domain/interfaces/repositories/Epic/IEpicRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { IStoryEntity } from "../../../domain/entities/Story/IStoryEntity";
import { UpdateStoryDTO } from "../../dtos/story/requestDTOs/UpdateStoryDTO";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectPriority } from "../../../domain/enums/ProjectPriority";
import { StoryStatus } from "../../../domain/enums/StoryStatus";

import { ISocketService } from "../../../domain/interfaces/services/ISocketService";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";
import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";
import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { TaskStatus } from "../../../domain/enums/TaskStatus";

@injectable()
export class UpdateStoryUseCase implements IUpdateStoryUseCase {
    constructor(
        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("IEpicRepository")
        private _epicRepository: IEpicRepository,

        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,

        @inject("ISocketService")
        private _socketService: ISocketService,

        @inject("INotificationRepository")
        private _notificationRepository: INotificationRepository,

        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,
    ) { }

    async execute(
        projectId: string,
        storyId: string,
        data: UpdateStoryDTO,
        updatedBy: string,
    ): Promise<IStoryEntity> {
        const story = await this._storyRepository.findById(storyId);

        if (!story) {
            throw new Error("Story not found.");
        }

        if (story.projectId !== projectId) {
            throw new Error("Story does not belong to this project.");
        }

        // 1. Verify the active Product Owner.
        const membership =
            await this._projectMemberRepository.findMembership(
                story.projectId,
                updatedBy,
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.PRODUCT_OWNER
        ) {
            throw new Error(
                "Only the assigned Product Owner can manage the backlog.",
            );
        }

        if (story.isArchived) {
            throw new Error("Cannot update an archived story.");
        }

        // 2. Protect Stories assigned to a Sprint.
        // An assigned Story must remain READY.
        if (
            story.sprintId !== null &&
            data.status === StoryStatus.DRAFT
        ) {
            throw new Error(
                "Cannot change an assigned story to DRAFT. Remove it from the Sprint first.",
            );
        }

        // Story Points cannot change while the Story is assigned.
        if (
            story.sprintId !== null &&
            data.storyPoints !== undefined &&
            data.storyPoints !== story.storyPoints
        ) {
            throw new Error(
                "Cannot change story points while the story is assigned to a Sprint. Remove it from the Sprint first.",
            );
        }

        // 3. Prepare the updates.
        const updates: Partial<IStoryEntity> = {};

        if (data.title !== undefined) {
            const title = data.title.trim();

            if (!title) {
                throw new Error("Story title is required.");
            }

            updates.title = title;
        }

        if (data.description !== undefined) {
            const description = data.description.trim();

            if (!description) {
                throw new Error("Story description is required.");
            }

            updates.description = description;
        }

        if (data.priority !== undefined) {
            if (!Object.values(ProjectPriority).includes(data.priority)) {
                throw new Error("Invalid story priority.");
            }

            updates.priority = data.priority;
        }

        if (data.storyPoints !== undefined) {
            const validStoryPoints = [1, 2, 3, 5, 8, 13, 21];

            if (
                data.storyPoints !== null &&
                !validStoryPoints.includes(data.storyPoints)
            ) {
                throw new Error(
                    "Story points must be 1, 2, 3, 5, 8, 13, or 21.",
                );
            }

            updates.storyPoints = data.storyPoints;
        }

        if (data.status !== undefined) {
            if (!Object.values(StoryStatus).includes(data.status)) {
                throw new Error("Invalid story status.");
            }

            updates.status = data.status;
        }

        // A Story can be marked DONE only when all Tasks
// and Acceptance Criteria are completed.
if (data.status === StoryStatus.DONE) {

    const tasks = await this._taskRepository.getTasksByStory(storyId);

    if (tasks.length === 0 || tasks.some(
        (task) => task.status !== TaskStatus.DONE
    )) {
        throw new Error(
            "All Tasks must be completed before marking the Story as DONE."
        );
    }

    const acceptanceCriteria =
        data.acceptanceCriteria ?? story.acceptanceCriteria;

    if (
        !acceptanceCriteria.length ||
        acceptanceCriteria.some(
            (criterion) => !criterion.isCompleted
        )
    ) {
        throw new Error(
            "All Acceptance Criteria must be completed before marking the Story as DONE."
        );
    }
}

        if (data.acceptanceCriteria !== undefined) {
            updates.acceptanceCriteria = data.acceptanceCriteria;
        }

        if (data.labels !== undefined) {
            updates.labels = data.labels.map((label) => label.trim());
        }

        // 4. Validate the Story if it is or will be READY.
        const isBeingMarkedReady =
            data.status === StoryStatus.READY ||
            (data.status === undefined &&
                story.status === StoryStatus.READY);

        if (isBeingMarkedReady) {
            const title = updates.title ?? story.title;
            const description = updates.description ?? story.description;
            const priority = updates.priority ?? story.priority;

            const storyPoints =
                updates.storyPoints !== undefined
                    ? updates.storyPoints
                    : story.storyPoints;

            const acceptanceCriteria =
                updates.acceptanceCriteria ?? story.acceptanceCriteria;

            if (!title.trim()) {
                throw new Error(
                    "A title is required for a READY story.",
                );
            }

            if (!description.trim()) {
                throw new Error(
                    "A description is required for a READY story.",
                );
            }

            if (!Object.values(ProjectPriority).includes(priority)) {
                throw new Error(
                    "A valid priority is required for a READY story.",
                );
            }

            const validStoryPoints = [1, 2, 3, 5, 8, 13, 21];

            if (
                storyPoints === null ||
                !validStoryPoints.includes(storyPoints)
            ) {
                throw new Error(
                    "A valid story point estimate is required for a READY story.",
                );
            }

            if (
                !Array.isArray(acceptanceCriteria) ||
                acceptanceCriteria.length === 0
            ) {
                throw new Error(
                    "At least one acceptance criterion is required for a READY story.",
                );
            }

            const hasIncompleteCriteria = acceptanceCriteria.some(
                (criterion) =>
                    !criterion.description ||
                    !criterion.description.trim(),
            );

            if (hasIncompleteCriteria) {
                throw new Error(
                    "Every acceptance criterion must have a description before the story can be READY.",
                );
            }
        }

        // 5. Verify the Project and Epic.
        const project = await this._projectRepository.findById(
            story.projectId,
        );

        if (!project) {
            throw new Error("Project not found.");
        }

        const epic = await this._epicRepository.findById(story.epicId);

        if (!epic) {
            throw new Error("Epic not found.");
        }

        if (epic.projectId !== story.projectId) {
            throw new Error(
                "Story's epic does not belong to its project.",
            );
        }

        if (epic.isArchived) {
            throw new Error(
                "Cannot update a story under an archived epic.",
            );
        }

        // 6. Update audit fields and save.
        updates.updatedBy = updatedBy;
        updates.updatedAt = new Date();

        const isStoryMarkedReady =
            story.status === StoryStatus.DRAFT &&
            updates.status === StoryStatus.READY;

        const updatedStory = await this._storyRepository.updateStory(
            storyId,
            updates,
        );

        if (!updatedStory) {
            throw new Error("Failed to update story.");
        }

        // 7. Notify the Scrum Master when a Story becomes READY.
        if (isStoryMarkedReady) {
            const projectMembers =
                await this._projectMemberRepository.getMembersByProject(
                    projectId,
                );

            const scrumMaster = projectMembers.find(
                (member) =>
                    member.scrumRole === ProjectScrumRole.SCRUM_MASTER &&
                    member.status === ProjectMemberStatus.ACTIVE,
            );

            if (scrumMaster) {
                const notification =
                    await this._notificationRepository.createNotification({
                        recipientId: scrumMaster.userId,
                        senderId: updatedBy,
                        eventType: NotificationEventType.STORY_READY,
                        message: `The story "${updatedStory.title}" is ready for sprint planning.`,
                        resourceId: updatedStory._id,
                        resourceType: NotificationType.STORY,
                        isRead: false,
                        createdAt: new Date(),
                    });

                this._socketService.emitToUser(
                    scrumMaster.userId,
                    "notification:story-ready",
                    notification,
                );
            }
        }

        return updatedStory;
    }
}
