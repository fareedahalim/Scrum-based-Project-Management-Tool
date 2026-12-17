
import { inject, injectable } from "tsyringe";

import { ICreateTaskUseCase } from "../../interface/task/ICreateTaskUseCase";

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

import { CreateTaskDTO } from "../../dtos/task/requestDTOs/CreateTaskDTO";
import { TASK_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class CreateTaskUseCase implements ICreateTaskUseCase {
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
        private _projectRepository: IProjectRepository,
    ) {}

    async execute(
        data: CreateTaskDTO,
        createdBy: string,
    ): Promise<ITaskEntity> {

        // 1. Verify that the Story exists.
        const story = await this._storyRepository.findById(data.storyId);

        if (!story) {
            throw new AppError(TASK_ERRORS.STORY_NOT_FOUND, 404);
        }

        // 2. Prevent Task creation under an archived Story.
        if (story.isArchived) {
            throw new AppError(TASK_ERRORS.STORY_ARCHIVED, 400);
        }

        // 3. The Story must belong to a Sprint.
        if (!story.sprintId) {
            throw new AppError(
                TASK_ERRORS.STORY_NOT_ASSIGNED_TO_SPRINT,
                400
            );
        }

        // 4. Verify that the Sprint exists.
        const sprint = await this._sprintRepository.findById(story.sprintId);

        if (!sprint) {
            throw new AppError(TASK_ERRORS.SPRINT_NOT_FOUND, 404);
        }

        // 5. Verify that the Sprint belongs to the Story's project.
        if (sprint.projectId !== story.projectId) {
            throw new AppError(TASK_ERRORS.SPRINT_PROJECT_MISMATCH, 400);
        }

        // 6. Tasks can only be created under an ACTIVE Sprint.
        if (sprint.status !== SprintStatus.ACTIVE) {
            throw new AppError(TASK_ERRORS.SPRINT_NOT_ACTIVE, 400);
        }

        // 7. Find the Project.
        const project = await this._projectRepository.findById(story.projectId);

        if (!project) {
            throw new AppError("Project not found.", 404);
        }

        // 8. Verify that the creator is an active project member.
        const membership =
            await this._projectMemberRepository.findMembership(
                story.projectId,
                createdBy
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            ![
                ProjectScrumRole.DEVELOPER,
                ProjectScrumRole.SCRUM_MASTER,
            ].includes(membership.scrumRole)
        ) {
            throw new AppError(
                TASK_ERRORS.ONLY_DEVELOPER_OR_SCRUM_MASTER_CAN_CREATE_TASK,
                403
            );
        }

        // 9. Validate Task title and description.
        const title = data.title.trim();
        const description = data.description.trim();

        if (!title) {
            throw new AppError(TASK_ERRORS.TASK_TITLE_REQUIRED, 400);
        }

        if (!description) {
            throw new AppError(TASK_ERRORS.TASK_DESCRIPTION_REQUIRED, 400);
        }

        // 10. Validate priority.
        const priority = data.priority ?? ProjectPriority.MEDIUM;

        if (!Object.values(ProjectPriority).includes(priority)) {
            throw new AppError(TASK_ERRORS.TASK_PRIORITY_INVALID, 400);
        }

        // 11. Validate estimated hours.
      const estimatedHours = data.estimatedHours ?? null;

if (
    estimatedHours !== null &&
    (
        !Number.isFinite(estimatedHours) ||
        estimatedHours < 0 ||
        estimatedHours > 1000 ||
        !Number.isInteger(estimatedHours * 2)
    )
) {
    throw new AppError(
        TASK_ERRORS.TASK_ESTIMATED_HOURS_INVALID,
        400
    );
}

        // 12. Validate due date.
        const dueDate = data.dueDate ?? null;

        if (dueDate !== null) {
            const parsedDueDate = new Date(dueDate);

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

            // Due date cannot be in the past.
            const today = toDateOnly(new Date());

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
        }

        // 13. Prepare the Task entity.
        const now = new Date();

        const taskData: ITaskEntity = {
            storyId: story._id!,
            title,
            description,
            assignedTo: null,
            status: TaskStatus.TODO,
            reviewFeedback: null,
            priority,
            estimatedHours,
            dueDate: dueDate ? new Date(dueDate) : null,
            createdBy,
            updatedBy: createdBy,
            createdAt: now,
            updatedAt: now,
        };

        // 14. Save and return the new Task.
        return await this._taskRepository.createTask(taskData);
    }
}
