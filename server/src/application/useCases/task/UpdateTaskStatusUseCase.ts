
import { inject, injectable } from "tsyringe";

import { IUpdateTaskStatusUseCase } from "../../interface/task/IUpdateTaskStatusUseCase";
import { UpdateTaskStatusDTO } from "../../dtos/task/requestDTOs/UpdateTaskStatusDTO";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { INotificationRepository } from "../../../domain/interfaces/repositories/Notification/INotificationRepository";
import { ISocketService } from "../../../domain/interfaces/services/ISocketService";

import { NotificationType } from "../../../domain/entities/Notification/INotificationEntity";
import { NotificationEventType } from "../../../domain/enums/NotifictionEventType";
import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

import { TaskStatus } from "../../../domain/enums/TaskStatus";
import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

import { TASK_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";
import { StoryStatus } from "../../../domain/enums/StoryStatus";

@injectable()
export class UpdateTaskStatusUseCase implements IUpdateTaskStatusUseCase {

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
        projectId: string,
        taskId: string,
        data: UpdateTaskStatusDTO,
        updatedBy: string
    ): Promise<ITaskEntity> {

        // 1. Find Task
        const task = await this._taskRepository.findById(taskId);

        if (!task) {
            throw new AppError(TASK_ERRORS.TASK_NOT_FOUND, 404);
        }

        // 2. Find Story
        const story = await this._storyRepository.findById(task.storyId);

        if (!story) {
            throw new AppError(TASK_ERRORS.STORY_NOT_FOUND, 404);
        }

        if (story.projectId !== projectId) {
            throw new AppError("Task does not belong to this project.", 400);
        }

        if (story.isArchived) {
            throw new AppError(TASK_ERRORS.STORY_ARCHIVED, 400);
        }

        // 3. Verify active Sprint
        if (!story.sprintId) {
            throw new AppError(TASK_ERRORS.STORY_NOT_ASSIGNED_TO_SPRINT, 400);
        }

        const sprint = await this._sprintRepository.findById(story.sprintId);

        if (!sprint) {
            throw new AppError(TASK_ERRORS.SPRINT_NOT_FOUND, 404);
        }

        if (sprint.projectId !== projectId) {
            throw new AppError(TASK_ERRORS.SPRINT_PROJECT_MISMATCH, 400);
        }

        if (sprint.status !== SprintStatus.ACTIVE) {
            throw new AppError(TASK_ERRORS.SPRINT_NOT_ACTIVE, 400);
        }

        // 4. Validate requested status
        if (!Object.values(TaskStatus).includes(data.status)) {
            throw new AppError(TASK_ERRORS.TASK_STATUS_INVALID, 400);
        }

        // 5. Verify active project membership
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                updatedBy
            );

        if (!membership || membership.status !== ProjectMemberStatus.ACTIVE) {
            throw new AppError(
                TASK_ERRORS.TASK_STATUS_UPDATE_FORBIDDEN,
                403
            );
        }

        const isScrumMaster =
            membership.scrumRole === ProjectScrumRole.SCRUM_MASTER;

        const isAssignedDeveloper =
            membership.scrumRole === ProjectScrumRole.DEVELOPER &&
            task.assignedTo !== null &&
            String(task.assignedTo) === String(updatedBy);

        if (task.status === TaskStatus.DONE) {
            throw new AppError(
                TASK_ERRORS.TASK_STATUS_TRANSITION_INVALID,
                400
            );
        }

        // 6. Developer workflow

        // 6. Developer workflow
        if (isAssignedDeveloper) {
            const allowedTransitions: Record<TaskStatus, TaskStatus[]> = {
                [TaskStatus.TODO]: [
                    TaskStatus.IN_PROGRESS,
                ],
                [TaskStatus.IN_PROGRESS]: [
                    TaskStatus.REVIEW,
                    TaskStatus.BLOCKED,
                ],
                [TaskStatus.BLOCKED]: [
                    TaskStatus.IN_PROGRESS,
                ],
                [TaskStatus.REVIEW]: [],
                [TaskStatus.DONE]: [],
            };

            if (!allowedTransitions[task.status]?.includes(data.status)) {
                throw new AppError(
                    TASK_ERRORS.TASK_STATUS_TRANSITION_INVALID,
                    400
                );
            }

            const updates: Partial<ITaskEntity> = {
                status: data.status,
                updatedBy,
            };

            // Clear previous review feedback when Developer resubmits.
            if (data.status === TaskStatus.REVIEW) {
                updates.reviewFeedback = null;
            }

            const updatedTask = await this._taskRepository.updateTask(
                taskId,
                updates
            );

            if (!updatedTask) {
                throw new AppError(
                    TASK_ERRORS.TASK_UPDATION_FAILED,
                    500
                );
            }

            // Notify the Scrum Master when the Developer submits for review.
            if (data.status === TaskStatus.REVIEW) {
                const projectMembers =
                    await this._projectMemberRepository.getMembersByProject(projectId);

                const scrumMaster = projectMembers.find(
                    (member) =>
                        member.scrumRole === ProjectScrumRole.SCRUM_MASTER &&
                        member.status === ProjectMemberStatus.ACTIVE
                );

                if (scrumMaster) {
                    const notification =
                        await this._notificationRepository.createNotification({
                            recipientId: scrumMaster.userId,
                            senderId: updatedBy,
                            eventType: NotificationEventType.TASK_SUBMITTED_FOR_REVIEW,
                            message: `The task "${updatedTask.title}" has been submitted for review.`,
                            resourceId: updatedTask._id,
                            resourceType: NotificationType.TASK,
                            isRead: false,
                            createdAt: new Date(),
                        });

                    this._socketService.emitToUser(
                        scrumMaster.userId,
                        "notification:task-submitted-for-review",
                        notification
                    );
                }
            }

            return updatedTask;
        }


        // 7. Scrum Master review workflow
        if (isScrumMaster) {

            if (task.status !== TaskStatus.REVIEW) {
                throw new AppError(
                    TASK_ERRORS.TASK_STATUS_TRANSITION_INVALID,
                    400
                );
            }

            if (data.status !== TaskStatus.DONE &&
                data.status !== TaskStatus.IN_PROGRESS) {
                throw new AppError(
                    TASK_ERRORS.TASK_STATUS_TRANSITION_INVALID,
                    400
                );
            }

            const updates: Partial<ITaskEntity> = {
                status: data.status,
                updatedBy
            };

            if (data.status === TaskStatus.IN_PROGRESS) {
                const feedback = data.feedback?.trim();

                if (!feedback) {
                    throw new AppError(
                        TASK_ERRORS.TASK_REVIEW_FEEDBACK_REQUIRED,
                        400
                    );
                }

                updates.reviewFeedback = feedback;
            }

            if (data.status === TaskStatus.DONE) {
                updates.reviewFeedback = null;
            }

            const updatedTask = await this._taskRepository.updateTask(
                taskId,
                updates
            );

            if (!updatedTask) {
                throw new AppError(TASK_ERRORS.TASK_UPDATION_FAILED, 500);
            }

            
            // Automatically mark the User Story as DONE
            // when all tasks under that story are completed.
            if (data.status === TaskStatus.DONE) {
                const storyId = story._id;

                if (!storyId) {
                    throw new AppError("User Story ID is missing.", 400);
                }

                const storyTasks = await this._taskRepository.getTasksByStory(
                    storyId
                );

                const allTasksCompleted =
                    storyTasks.length > 0 &&
                    storyTasks.every(
                        (storyTask) => storyTask.status === TaskStatus.DONE
                    );

                if (allTasksCompleted && story.status !== StoryStatus.DONE) {
                    const updatedStory = await this._storyRepository.updateStory(
                        storyId,
                        {
                            status: StoryStatus.DONE,
                            updatedBy,
                        }
                    );

                    if (!updatedStory) {
                        throw new AppError(
                            "Unable to update User Story status.",
                            500
                        );
                    }
                }
            }
            // Notify the assigned Developer about the review result.
            if (task.assignedTo) {

                const isApproved = data.status === TaskStatus.DONE;

                const notification =
                    await this._notificationRepository.createNotification({
                        recipientId: task.assignedTo,
                        senderId: updatedBy,
                        eventType: isApproved
                            ? NotificationEventType.TASK_REVIEW_APPROVED
                            : NotificationEventType.TASK_CHANGES_REQUESTED,
                        message: isApproved
                            ? `Your task "${updatedTask.title}" has been approved.`
                            : `Changes have been requested for your task "${updatedTask.title}". Feedback: ${updatedTask.reviewFeedback}`,
                        resourceId: updatedTask._id,
                        resourceType: NotificationType.TASK,
                        isRead: false,
                        createdAt: new Date(),
                    });

                this._socketService.emitToUser(
                    task.assignedTo,
                    isApproved
                        ? "notification:task-review-approved"
                        : "notification:task-changes-requested",
                    notification
                );
            }

            return updatedTask;
        }

        // 8. Other project roles cannot update Task status
        throw new AppError(
            TASK_ERRORS.TASK_STATUS_UPDATE_FORBIDDEN,
            403
        );
    }
}
