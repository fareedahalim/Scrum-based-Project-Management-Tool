
import { inject, injectable } from "tsyringe";

import { IGetTeamMembersUseCase } from "../../interface/team/IGetTeamMembersUseCase";

import { ITeamRepository } from "../../../domain/interfaces/repositories/Team/ITeamRepository";
import { ITeamMemberRepository } from "../../../domain/interfaces/repositories/TeamMember/ITeamMemberRepository";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";

import { TEAM_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";
import { UserRoles } from "../../../domain/enums/UserRole";

@injectable()
export class GetTeamMembersUseCase
  implements IGetTeamMembersUseCase {

  constructor(
    @inject("ITeamRepository")
    private _teamRepo: ITeamRepository,

    @inject("ITeamMemberRepository")
    private _teamMemberRepo: ITeamMemberRepository,

    @inject("IUserRepository")
    private _userRepo: IUserRepository
  ) { }

  async execute(
    teamId: string,
    userId: string,
    role: UserRoles
) {
    const team = await this._teamRepo.findById(teamId);

    if (!team || team.isDeleted) {
        throw new AppError(TEAM_ERRORS.TEAM_NOT_FOUND, 404);
    }

    // Only ADMIN or a member of this team can view its members
    if (role !== UserRoles.ADMIN) {
        const membership = await this._teamMemberRepo.findMembership(
            teamId,
            userId
        );

        if (!membership) {
            throw new AppError(TEAM_ERRORS.TEAM_ACCESS_DENIED, 403);
        }
    }

    const memberships =
        await this._teamMemberRepo.getMembersByTeam(teamId);

    const members = await Promise.all(
        memberships.map(async (membership) => {
            const user = await this._userRepo.findById(
                membership.userId
            );

            if (!user || !user.isActive) {
                return null;
            }

            return {
                id: membership._id!.toString(),
                userId: membership.userId,
                teamId: membership.teamId,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                profileImage: user.profileImage ?? null,
                joinedAt: membership.joinedAt,
            };
        })
    );

    return members.filter(
        (member): member is NonNullable<typeof member> =>
            member !== null
    );
}
}
