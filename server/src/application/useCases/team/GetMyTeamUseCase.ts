
import { inject, injectable } from "tsyringe";

import { IGetMyTeamUseCase } from "../../interface/team/IGetMyTeamUseCase";
import { ITeamRepository } from "../../../domain/interfaces/repositories/Team/ITeamRepository";
import { ITeamMemberRepository } from "../../../domain/interfaces/repositories/TeamMember/ITeamMemberRepository";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";
import { MyTeamResponseDTO } from "../../dtos/team/responseDTOs/MyTeamResponseDTO";

@injectable()
export class GetMyTeamUseCase implements IGetMyTeamUseCase {
    constructor(
        @inject("ITeamRepository")
        private _teamRepo: ITeamRepository,

        @inject("ITeamMemberRepository")
        private _teamMemberRepo: ITeamMemberRepository,

        @inject("IUserRepository")
        private _userRepo: IUserRepository
    ) {}

    async execute(
        userId: string
    ): Promise<MyTeamResponseDTO | null> {

        // 1. Find the user's team membership
        const membership =
            await this._teamMemberRepo.findMembershipByUser(userId);

        if (!membership) {
            return null;
        }

        // 2. Find the active team
        const team =
            await this._teamRepo.findById(membership.teamId);

        if (!team || team.isDeleted) {
            return null;
        }

        // 3. Get team lead if assigned
        let leadData = null;

        if (team.lead) {
            const leadUser =
                await this._userRepo.findById(team.lead);

            if (leadUser && leadUser.isActive) {
                leadData = {
                    id: leadUser._id!,
                    firstName: leadUser.firstName,
                    lastName: leadUser.lastName,
                    email: leadUser.email,
                    profileImage: leadUser.profileImage,
                };
            }
        }

        // 4. Get team memberships
        const teamMemberships =
            await this._teamMemberRepo.getMembersByTeam(team._id!);

        // 5. Get active user details
        const userResults = await Promise.all(
            teamMemberships.map((item) =>
                this._userRepo.findById(item.userId)
            )
        );

        const members = userResults
            .filter(
                (user) => user !== null && user.isActive
            )
            .map((user) => ({
                id: user!._id!,
                firstName: user!.firstName,
                lastName: user!.lastName,
                email: user!.email,
                profileImage: user!.profileImage,
            }));

        // 6. Return team details
        return {
            id: team._id!,
            name: team.name,
            description: team.description,
            lead: leadData,
            members,
            createdAt: team.createdAt,
            updatedAt: team.updatedAt,
        };
    }
}
