
import { inject, injectable } from "tsyringe";

import { IGetTeamByIdUseCase } from "../../interface/team/IGetTeamByIdUseCase";

import { ITeamRepository } from "../../../domain/interfaces/repositories/Team/ITeamRepository";
import { ITeamMemberRepository } from "../../../domain/interfaces/repositories/TeamMember/ITeamMemberRepository";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";

import { TeamResponseDTO } from "../../dtos/team/responseDTOs/TeamResponseDTO";

import { UserRoles } from "../../../domain/enums/UserRole";
import { TEAM_ERRORS } from "../../../domain/constants/errorMessages";

import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class GetTeamByIdUseCase implements IGetTeamByIdUseCase {
    constructor(
        @inject("ITeamRepository")
        private _teamRepo: ITeamRepository,

        @inject("ITeamMemberRepository")
        private _teamMemberRepo: ITeamMemberRepository,

        @inject("IUserRepository")
        private _userRepo: IUserRepository
    ) {}

    async execute(
        teamId: string,
        userId: string,
        role: UserRoles
    ): Promise<TeamResponseDTO> {

        // 1. Find team
        const team = await this._teamRepo.findById(teamId);

        if (!team || team.isDeleted) {
            throw new AppError(TEAM_ERRORS.TEAM_NOT_FOUND, 404);
        }

        // 2. Check access permission
        if (role !== UserRoles.ADMIN) {
            const membership = await this._teamMemberRepo.findMembership(
                teamId,
                userId
            );

            if (!membership) {
                throw new AppError(TEAM_ERRORS.TEAM_ACCESS_DENIED, 403);
            }
        }

        // 3. Get optional team lead
        let leadData = null;

        if (team.lead) {
            const leadUser = await this._userRepo.findById(team.lead);

            if (leadUser && leadUser.isActive) {
                leadData = {
                    id: leadUser._id!.toString(),
                    firstName: leadUser.firstName,
                    lastName: leadUser.lastName,
                };
            }
        }

        // 4. Return team details
        return {
            id: team._id!.toString(),
            name: team.name,
            description: team.description,
            lead: leadData,
            createdAt: team.createdAt,
            updatedAt: team.updatedAt,
        };
    }
}
