
import { inject, injectable } from "tsyringe";

import { IGetSprintReportUseCase } from "../../interface/sprint/IGetSprintReportUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";
import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { StoryStatus } from "../../../domain/enums/StoryStatus";
import { TaskStatus } from "../../../domain/enums/TaskStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";

import { SprintReportResponseDTO } from "../../dtos/sprint/responseDTOs/SprintReportResponseDTO";

import { AppError } from "../../../shared/errors/AppError";
import { ERROR_MESSAGES } from "../../../domain/constants/errorMessages";

@injectable()
export class GetSprintReportUseCase implements IGetSprintReportUseCase {
    constructor(
        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IStoryRepository")
        private readonly _storyRepository: IStoryRepository,

        @inject("ITaskRepository")
        private readonly _taskRepository: ITaskRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository,

        @inject("IUserRepository")
        private readonly _userRepository: IUserRepository
    ) {}

    async execute(
        projectId: string,
        sprintId: string,
        userId: string
    ): Promise<SprintReportResponseDTO> {

        // 1. Find Sprint and verify its project.
        const sprint = await this._sprintRepository.findById(sprintId);

        if (!sprint || sprint.projectId !== projectId) {
            throw new AppError("Sprint not found.", 404);
        }

        // 2. Verify active project membership.
        const membership =
            await this._projectMemberRepository.findMembership(
                projectId,
                userId
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE
        ) {
            throw new AppError(ERROR_MESSAGES.FORBIDDEN, 403);
        }

        // 3. Fetch Sprint Stories, Tasks, and active project members.
        const [stories, tasks, members] = await Promise.all([
            this._storyRepository.getStoriesBySprint(projectId, sprintId),
            this._taskRepository.getTasksBySprint(projectId, sprintId),
            this._projectMemberRepository.getMembersByProject(projectId),
        ]);

        // 4. Story statistics.
        const completedStories = stories.filter(
            (story) => story.status === StoryStatus.DONE
        );

        const totalStoryPoints = stories.reduce(
            (total, story) => total + (story.storyPoints ?? 0),
            0
        );

        const completedStoryPoints = completedStories.reduce(
            (total, story) => total + (story.storyPoints ?? 0),
            0
        );

        const remainingStoryPoints = Math.max(
            0,
            totalStoryPoints - completedStoryPoints
        );

        const storyCompletionPercentage =
            stories.length > 0
                ? Math.round((completedStories.length / stories.length) * 100)
                : 0;

        // 5. Task statistics.
        const completedTasks = tasks.filter(
            (task) => task.status === TaskStatus.DONE
        );

        const todoTasks = tasks.filter(
            (task) => task.status === TaskStatus.TODO
        );

        const inProgressTasks = tasks.filter(
            (task) => task.status === TaskStatus.IN_PROGRESS
        );

        const reviewTasks = tasks.filter(
            (task) => task.status === TaskStatus.REVIEW
        );

        const blockedTasks = tasks.filter(
            (task) => task.status === TaskStatus.BLOCKED
        );

        const remainingTasks = tasks.length - completedTasks.length;

        const taskCompletionPercentage =
            tasks.length > 0
                ? Math.round((completedTasks.length / tasks.length) * 100)
                : 0;

        // 6. Developer workload.
        const developerMembers = members.filter(
            (member) =>
                member.scrumRole === ProjectScrumRole.DEVELOPER &&
                member.status === ProjectMemberStatus.ACTIVE
        );

        const developers = await Promise.all(
            developerMembers.map(async (member) => {
                const user = await this._userRepository.findById(
                    member.userId
                );

                if (!user) {
                    return null;
                }

                const assignedTasks = tasks.filter(
                    (task) => task.assignedTo === member.userId
                );

                const developerCompletedTasks = assignedTasks.filter(
                    (task) => task.status === TaskStatus.DONE
                );

                const developerInProgressTasks = assignedTasks.filter(
                    (task) => task.status === TaskStatus.IN_PROGRESS
                );

                const developerBlockedTasks = assignedTasks.filter(
                    (task) => task.status === TaskStatus.BLOCKED
                );

                const estimatedHours = assignedTasks.reduce(
                    (total, task) => total + (task.estimatedHours ?? 0),
                    0
                );

                const completionPercentage =
                    assignedTasks.length > 0
                        ? Math.round(
                            (developerCompletedTasks.length /
                                assignedTasks.length) * 100
                        )
                        : 0;

                return {
                    userId: member.userId,
                    name: `${user.firstName} ${user.lastName}`,
                    profileImage: user.profileImage,
                    assignedTasks: assignedTasks.length,
                    completedTasks: developerCompletedTasks.length,
                    remainingTasks:
                        assignedTasks.length - developerCompletedTasks.length,
                    inProgressTasks: developerInProgressTasks.length,
                    blockedTasks: developerBlockedTasks.length,
                    estimatedHours,
                    completionPercentage,
                };
            })
        );

        // 7. Sprint progress uses completed Story Points.
        const sprintProgressPercentage =
            totalStoryPoints > 0
                ? Math.round(
                    (completedStoryPoints / totalStoryPoints) * 100
                )
                : 0;

        // 8. Generate observations from actual report data.
        const observations: string[] = [];

        if (stories.length === 0) {
            observations.push("No Stories are assigned to this Sprint.");
        } else {
            observations.push(
                `${completedStories.length} of ${stories.length} Stories are completed.`
            );
        }

        if (tasks.length === 0) {
            observations.push("No Tasks are available for this Sprint.");
        } else {
            observations.push(
                `${completedTasks.length} of ${tasks.length} Tasks are completed.`
            );
        }

        if (blockedTasks.length > 0) {
            observations.push(
                `${blockedTasks.length} Task(s) are currently blocked and may need attention.`
            );
        }

        if (reviewTasks.length > 0) {
            observations.push(
                `${reviewTasks.length} Task(s) are waiting for review.`
            );
        }

        const unassignedTasks = tasks.filter(
            (task) => !task.assignedTo
        ).length;

        if (unassignedTasks > 0) {
            observations.push(
                `${unassignedTasks} Task(s) are currently unassigned.`
            );
        }

        // 9. Return report.
        return {
            sprint: {
                id: sprint._id!,
                name: sprint.name,
                goal: sprint.goal,
                startDate: sprint.startDate,
                endDate: sprint.endDate,
                actualStartDate: sprint.actualStartDate,
                completedAt: sprint.completedAt,
                status: sprint.status,
                totalStoryPoints,
                completedStoryPoints,
                remainingStoryPoints,
                progressPercentage: sprintProgressPercentage,
            },

            stories: {
                total: stories.length,
                completed: completedStories.length,
                remaining: stories.length - completedStories.length,
                completionPercentage: storyCompletionPercentage,
            },

            tasks: {
                total: tasks.length,
                completed: completedTasks.length,
                remaining: remainingTasks,
                todo: todoTasks.length,
                inProgress: inProgressTasks.length,
                review: reviewTasks.length,
                blocked: blockedTasks.length,
                completionPercentage: taskCompletionPercentage,
            },

            developers: developers.filter(
                (developer): developer is NonNullable<typeof developer> =>
                    developer !== null
            ),

            observations,
        };
    }
}
