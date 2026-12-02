import { inject, injectable } from "tsyringe";

import { IDeleteTeamUseCase } from "../../interface/team/IDeleteTeamUseCase";
import { ITeamRepository } from "../../../domain/interfaces/repositories/Team/ITeamRepository";
import { IProjectRepository } from "../../../domain/interfaces/repositories/Project/IProjectRepository";
import { ITeamMemberRepository } from "../../../domain/interfaces/repositories/TeamMember/ITeamMemberRepository";

import { TEAM_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class DeleteTeamUseCase implements IDeleteTeamUseCase {
    constructor(
        @inject("ITeamRepository")
        private _teamRepo: ITeamRepository,

        @inject("IProjectRepository")
        private _projectRepo: IProjectRepository,

        @inject("ITeamMemberRepository")
        private _teamMemberRepo: ITeamMemberRepository,
    ) {}

    async execute(teamId: string): Promise<void> {
        const existingTeam = await this._teamRepo.findById(teamId);

        if (!existingTeam || existingTeam.isDeleted) {
            throw new AppError(TEAM_ERRORS.TEAM_NOT_FOUND, 404);
        }

        const projects = await this._projectRepo.getProjectsByTeam(teamId);

        const hasUnfinishedProject = projects.some(
            (project) =>
                project.status !== "COMPLETED" &&
                project.status !== "ARCHIVED"
        );

        if (hasUnfinishedProject) {
            throw new AppError(
                "Cannot delete this team because it is assigned to an unfinished project.",
                409
            );
        }

        const deleted = await this._teamRepo.deleteTeam(teamId);

        if (!deleted) {
            throw new AppError(TEAM_ERRORS.TEAM_NOT_FOUND, 404);
        }

        // Remove all membership records of the deleted team
        await this._teamMemberRepo.deleteMembersByTeam(teamId);
    }
}