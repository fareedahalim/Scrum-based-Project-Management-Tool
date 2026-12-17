
import { inject, injectable } from "tsyringe";

import { IAssignTaskUseCase } from "../../interface/task/IAssignTaskUseCase";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";
import { ISocketService } from "../../../domain/interfaces/services/ISocketService";

import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";
import { AssignTaskDTO } from "../../dtos/task/requestDTOs/AssignTaskDTO";

import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { TaskStatus } from "../../../domain/enums/TaskStatus";

import { AppError } from "../../../shared/errors/AppError";
import { TASK_ERRORS } from "../../../domain/constants/errorMessages";

@injectable()
export class AssignTaskUseCase implements IAssignTaskUseCase {
    constructor(
        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("ISprintRepository")
        private _sprintRepository: ISprintRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,

        @inject("INotificationRepository")
        private _notificationRepository: INotificationRepository,

        @inject("ISocketService")
        private _socketService: ISocketService,
    ) { }

    async execute(
        data: AssignTaskDTO,
        assignedBy: string,
    ): Promise<ITaskEntity> {

        // 1. Find the Task.
        const task = await this._taskRepository.findById(data.taskId);

        if (!task) {
            throw new AppError(TASK_ERRORS.TASK_NOT_FOUND, 404);
        }

        // 2. Find the Story that owns this Task.
        const story = await this._storyRepository.findById(task.storyId);

        if (!story) {
            throw new AppError(TASK_ERRORS.STORY_NOT_FOUND, 404);
        }

        // 3. Prevent assignment under an archived Story.
        if (story.isArchived) {
            throw new AppError(TASK_ERRORS.STORY_ARCHIVED, 400);
        }

        // 4. The Story must belong to a Sprint.
        if (!story.sprintId) {
            throw new AppError(
                TASK_ERRORS.STORY_NOT_ASSIGNED_TO_SPRINT,
                400,
            );
        }

        // 5. Find the Sprint and verify its Project.
        const sprint = await this._sprintRepository.findById(story.sprintId);

        if (!sprint) {
            throw new AppError(TASK_ERRORS.SPRINT_NOT_FOUND, 404);
        }

        if (sprint.projectId !== story.projectId) {
            throw new AppError(TASK_ERRORS.SPRINT_PROJECT_MISMATCH, 400);
        }

        // 6. Tasks can only be assigned in an ACTIVE Sprint.
        if (sprint.status !== SprintStatus.ACTIVE) {
            throw new AppError(TASK_ERRORS.SPRINT_NOT_ACTIVE, 400);
        }

        // 7. Verify that the assigning user is an active Scrum Master.
        const scrumMasterMembership =
            await this._projectMemberRepository.findMembership(
                story.projectId,
                assignedBy,
            );

        if (
            !scrumMasterMembership ||
            scrumMasterMembership.status !== ProjectMemberStatus.ACTIVE ||
            scrumMasterMembership.scrumRole !== ProjectScrumRole.SCRUM_MASTER
        ) {
            throw new AppError(
                TASK_ERRORS.TASK_ASSIGNMENT_FORBIDDEN,
                403,
            );
        }

        // 8. Verify that the selected user is an active Developer.
        const developerMembership =
            await this._projectMemberRepository.findMembership(
                story.projectId,
                data.developerId,
            );

        if (
            !developerMembership ||
            developerMembership.status !== ProjectMemberStatus.ACTIVE ||
            developerMembership.scrumRole !== ProjectScrumRole.DEVELOPER
        ) {
            throw new AppError(
                TASK_ERRORS.TASK_ASSIGNEE_INVALID,
                400,
            );
        }

        // 9. Prevent reassignment of completed Tasks.
        if (task.status === TaskStatus.DONE) {
            throw new AppError(
                TASK_ERRORS.TASK_ALREADY_COMPLETED,
                400,
            );
        }

        // 10. Update Task assignment.
        const updatedTask = await this._taskRepository.updateTask(
            data.taskId,
            {
                assignedTo: data.developerId,
                updatedBy: assignedBy,
            },
        );

       if (!updatedTask) {
    throw new AppError(
        TASK_ERRORS.TASK_ASSIGNMENT_FAILED,
        409,
    );
}

// 11. Create a notification for the assigned Developer.
const notification =
    await this._notificationRepository.createNotification({
        recipientId: data.developerId,
        senderId: assignedBy,
        eventType: NotificationEventType.TASK_ASSIGNED,
        message: `You have been assigned the task "${updatedTask.title}".`,
        resourceId: updatedTask._id,
        resourceType: NotificationType.TASK,
        isRead: false,
        createdAt: new Date(),
    });

// 12. Send the notification through Socket.IO.
this._socketService.emitToUser(
    data.developerId,
    "notification:task-assigned",
    notification,
);

return updatedTask;
    }
}
