import { inject, injectable } from "tsyringe";

import { ICreateSprintUseCase } from "../../interface/sprint/ICreateSprintUseCase";

import { ISprintRepository } from "../../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";

import { CreateSprintDTO } from "../../dtos/sprint/requestDTOs/CreateSprintDTO";
import { SprintResponseDTO } from "../../dtos/sprint/responseDTOs/SprintResponseDTO";

import { ISprintEntity } from "../../../domain/entities/Sprint/ISprintEntity";

import { SprintStatus } from "../../../domain/enums/SprintStatus";
import { ProjectStatus } from "../../../domain/enums/ProjectStatus";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";

import { PROJECT_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class CreateSprintUseCase implements ICreateSprintUseCase {

    constructor(
        @inject("ISprintRepository")
        private readonly _sprintRepository: ISprintRepository,

        @inject("IProjectRepository")
        private readonly _projectRepository: IProjectRepository,

        @inject("IProjectMemberRepository")
        private readonly _projectMemberRepository: IProjectMemberRepository
    ) { }

    async execute(
        dto: CreateSprintDTO,
        userId: string
    ): Promise<SprintResponseDTO> {

        // 1. Validate Sprint name and goal.
        const name = dto.name.trim();

        if (!name) {
            throw new AppError("Sprint name is required.", 400);
        }

        const goal = dto.goal.trim();

        if (!goal) {
            throw new AppError("Sprint goal is required.", 400);
        }

        // 2. Validate capacity.
        if (!Number.isInteger(dto.capacity) || dto.capacity <= 0) {
            throw new AppError(
                "Sprint capacity must be a positive whole number.",
                400
            );
        }

        // 3. Validate dates.
        const startDate = new Date(dto.startDate);
        const endDate = new Date(dto.endDate);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime())
        ) {
            throw new AppError("Invalid Sprint dates.", 400);
        }

        if (endDate <= startDate) {
            throw new AppError(
                "Sprint end date must be after its start date.",
                400
            );
        }

        // 4. Find the Project.
        const project = await this._projectRepository.findById(
            dto.projectId
        );

        if (!project) {
            throw new AppError(PROJECT_ERRORS.PROJECT_NOT_FOUND, 404);
        }

        // 5. A Sprint cannot be created in a completed or archived Project.
        if (
            project.status === ProjectStatus.COMPLETED ||
            project.status === ProjectStatus.ARCHIVED
        ) {
            throw new AppError(
                "Sprints cannot be created in completed or archived projects.",
                400
            );
        }

        // 6. Verify that the user is the active Scrum Master.
        const membership =
            await this._projectMemberRepository.findMembership(
                dto.projectId,
                userId
            );

        if (
            !membership ||
            membership.status !== ProjectMemberStatus.ACTIVE ||
            membership.scrumRole !== ProjectScrumRole.SCRUM_MASTER
        ) {
            throw new AppError(
                "Only the active Scrum Master of this project can create Sprints.",
                403
            );
        }

        // 7. Sprint must fit within the Project timeline.
        if (startDate < project.startDate) {
            throw new AppError(
                "Sprint start date cannot be before the Project start date.",
                400
            );
        }

        if (project.endDate && endDate > project.endDate) {
            throw new AppError(
                "Sprint end date cannot be after the Project end date.",
                400
            );
        }

        // 8. Check whether another Sprint overlaps these dates.
        const overlappingSprint =
            await this._sprintRepository.findOverlappingSprint(
                dto.projectId,
                startDate,
                endDate
            );

        if (overlappingSprint) {
            throw new AppError(
                "This Sprint overlaps with an existing Sprint.",
                409
            );
        }

        // 9. Prepare Sprint entity.
        const now = new Date();

        const sprint: ISprintEntity = {
            projectId: dto.projectId,
            name,
            goal,
            startDate,
            endDate,
            actualStartDate: null,
            completedAt: null,
            capacity: dto.capacity,
            status: SprintStatus.PLANNED,
            createdBy: userId,
            createdAt: now,
            updatedAt: now,
        };

        // 10. Save Sprint.
        const sprintId = await this._sprintRepository.create(sprint);

        // 11. Return Sprint response.
        return {
            _id: sprintId,
            projectId: sprint.projectId,
            name: sprint.name,
            goal: sprint.goal,
            startDate: sprint.startDate,
            endDate: sprint.endDate,
            capacity: sprint.capacity,
            status: sprint.status,
            createdBy: sprint.createdBy,
            createdAt: sprint.createdAt,
            updatedAt: sprint.updatedAt,
        };
    }
}