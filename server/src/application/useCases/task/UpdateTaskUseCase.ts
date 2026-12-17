
import { inject, injectable } from "tsyringe";

import { IUpdateTaskUseCase } from "../../interface/task/IUpdateTaskUseCase";
import { UpdateTaskDTO } from "../../dtos/task/requestDTOs/UpdateTaskDTO";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";

import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";

import { TaskStatus } from "../../../domain/enums/TaskStatus";
import { ProjectPriority } from "../../../domain/enums/ProjectPriority";
import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

import { TASK_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class UpdateTaskUseCase implements IUpdateTaskUseCase {
    constructor(
        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,

        @inject("ISprintRepository")
        private _sprintRepository: ISprintRepository,

        @inject("IProjectMemberRepository")
        private _projectMemberRepository: IProjectMemberRepository,

        @inject("IProjectRepository")
        private _projectRepository: IProjectRepository
    ) {}

    async execute(
        projectId: string,
        taskId: string,
        data: UpdateTaskDTO,
        updatedBy: string
    ): Promise<ITaskEntity> {

        // 1. Find the Task.
        const task = await this._taskRepository.findById(taskId);

        if (!task) {
            throw new AppError(TASK_ERRORS.TASK_NOT_FOUND, 404);
        }

        // 2. Find the Story containing this Task.
        const story = await this._storyRepository.findById(task.storyId);

        if (!story) {
            throw new AppError(TASK_ERRORS.STORY_NOT_FOUND, 404);
        }

        // 3. Verify that the Story belongs to the requested Project.
        if (story.projectId !== projectId) {
            throw new AppError("Task does not belong to this project.", 400);
        }

        if (story.isArchived) {
            throw new AppError(TASK_ERRORS.STORY_ARCHIVED, 400);
        }

        // 4. Verify that the Story belongs to an active Sprint.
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

        // 5. Find the Project.
        const project = await this._projectRepository.findById(projectId);

        if (!project) {
            throw new AppError("Project not found.", 404);
        }

        // 6. Check the user's active project membership.
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                updatedBy
            );

        if (!membership || membership.status !== ProjectMemberStatus.ACTIVE) {
            throw new AppError(
                "You are not an active member of this project.",
                403
            );
        }

        // Scrum Master can update any Task.
        // Developer can update only their own assigned Task.
        const isScrumMaster =
            membership.scrumRole === ProjectScrumRole.SCRUM_MASTER;

        const isAssignedDeveloper =
            membership.scrumRole === ProjectScrumRole.DEVELOPER &&
            task.assignedTo !== null &&
            String(task.assignedTo) === String(updatedBy);

        if (!isScrumMaster && !isAssignedDeveloper) {
            throw new AppError(
                "You are not allowed to update this task.",
                403
            );
        }

        // 7. A completed Task cannot be edited.
        if (task.status === TaskStatus.DONE) {
            throw new AppError("A completed task cannot be edited.", 400);
        }

        // 8. Validate and prepare the fields to update.
        const updates: Partial<ITaskEntity> = {};

       if (data.title !== undefined) {
    const title = data.title.trim();

    if (title.length < 3 || title.length > 150) {
        throw new AppError(
            "Task title must contain between 3 and 150 characters.",
            400
        );
    }

    updates.title = title;
}

       if (data.description !== undefined) {
    const description = data.description.trim();

    if (description.length < 10 || description.length > 1000) {
        throw new AppError(
            "Task description must contain between 10 and 1000 characters.",
            400
        );
    }

    updates.description = description;
}

        if (data.priority !== undefined) {
            if (!Object.values(ProjectPriority).includes(data.priority)) {
                throw new AppError(TASK_ERRORS.TASK_PRIORITY_INVALID, 400);
            }

            updates.priority = data.priority;
        }

       if (data.estimatedHours !== undefined) {
    if (
        data.estimatedHours !== null &&
        (
            !Number.isFinite(data.estimatedHours) ||
            data.estimatedHours < 0 ||
            data.estimatedHours > 1000 ||
            !Number.isInteger(data.estimatedHours * 2)
        )
    ) {
        throw new AppError(
            TASK_ERRORS.TASK_ESTIMATED_HOURS_INVALID,
            400
        );
    }

    updates.estimatedHours = data.estimatedHours;
}

        // 9. Validate the due date when it is provided.
        if (data.dueDate !== undefined) {
            if (data.dueDate === null) {
                // Allow removing an existing due date.
                updates.dueDate = null;
            } else {
                const parsedDueDate = new Date(data.dueDate);

                if (Number.isNaN(parsedDueDate.getTime())) {
                    throw new AppError("Invalid task due date.", 400);
                }

                // Convert dates to UTC calendar dates for comparison.
                const toDateOnly = (date: Date): number =>
                    Date.UTC(
                        date.getUTCFullYear(),
                        date.getUTCMonth(),
                        date.getUTCDate()
                    );

                const selectedDate = toDateOnly(parsedDueDate);
                const sprintStartDate = toDateOnly(sprint.startDate);
                const sprintEndDate = toDateOnly(sprint.endDate);
                const projectStartDate = toDateOnly(project.startDate);
                const today = toDateOnly(new Date());

                // Due date cannot be in the past.
                if (selectedDate < today) {
                    throw new AppError(
                        "Task due date cannot be in the past.",
                        400
                    );
                }

                // Due date must be within the Sprint.
                if (
                    selectedDate < sprintStartDate ||
                    selectedDate > sprintEndDate
                ) {
                    throw new AppError(
                        "Task due date must be within the sprint start and end dates.",
                        400
                    );
                }

                // Due date cannot be before the Project starts.
                if (selectedDate < projectStartDate) {
                    throw new AppError(
                        "Task due date cannot be before the project start date.",
                        400
                    );
                }

                // Check the Project end date if one exists.
                if (project.endDate) {
                    const projectEndDate = toDateOnly(project.endDate);

                    if (selectedDate > projectEndDate) {
                        throw new AppError(
                            "Task due date cannot be after the project end date.",
                            400
                        );
                    }
                }

                updates.dueDate = parsedDueDate;
            }
        }

        if (Object.keys(updates).length === 0) {
            throw new AppError(
                "Please provide at least one field to update.",
                400
            );
        }

        // 10. Update audit information.
        updates.updatedBy = updatedBy;

        // 11. Save the updated Task.
        const updatedTask = await this._taskRepository.updateTask(
            taskId,
            updates
        );

        if (!updatedTask) {
            throw new AppError(TASK_ERRORS.TASK_UPDATION_FAILED, 500);
        }

        return updatedTask;
    }
}
