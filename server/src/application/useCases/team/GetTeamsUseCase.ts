
import { inject, injectable } from "tsyringe";

import { IGetTeamsUseCase } from "../../interface/team/IGetTeamsUseCase";

import { ITeamRepository } from "../../../domain/interfaces/repositories/Team/ITeamRepository";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";

import { TeamResponseDTO } from "../../dtos/team/responseDTOs/TeamResponseDTO";

import { UserRoles } from "../../../domain/enums/UserRole";

@injectable()
export class GetTeamsUseCase implements IGetTeamsUseCase {
    constructor(
        @inject("ITeamRepository")
        private _teamRepo: ITeamRepository,

        @inject("IUserRepository")
        private _userRepo: IUserRepository
    ) {}

    async execute(
        userId: string,
        role: UserRoles
    ): Promise<TeamResponseDTO[]> {

        // 1. Get teams based on user role
        const teams =
            role === UserRoles.ADMIN
                ? await this._teamRepo.getAllTeams()
                : await this._teamRepo.getTeamsByMember(userId);

        // 2. Prepare team response
        const teamResponses = await Promise.all(
            teams.map(async (team) => {

                let leadData = null;

                // 3. Get optional team lead
                if (team.lead) {
                    const lead = await this._userRepo.findById(
                        team.lead
                    );

                    if (lead && lead.isActive) {
                        leadData = {
                            id: lead._id!.toString(),
                            firstName: lead.firstName,
                            lastName: lead.lastName,
                        };
                    }
                }

                return {
                    id: team._id!.toString(),
                    name: team.name,
                    description: team.description,
                    lead: leadData,
                    createdAt: team.createdAt,
                    updatedAt: team.updatedAt,
                };
            })
        );

        return teamResponses;
    }
}
