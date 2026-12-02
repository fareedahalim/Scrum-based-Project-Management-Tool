
import { inject, injectable } from "tsyringe";

import { ICreateTeamUseCase } from "../../interface/team/ICreateTeamUseCase";
import { ITeamRepository } from "../../../domain/interfaces/repositories/Team/ITeamRepository";
import { CreateTeamDTO } from "../../dtos/team/requestDTOs/CreateTeamDTO";
import { TeamResponseDTO } from "../../dtos/team/responseDTOs/TeamResponseDTO";
import { TEAM_ERRORS } from "../../../domain/constants/errorMessages";
import { USER_ERRORS } from "../../../domain/constants/errorMessages";

import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";
import { ITeamEntity } from "../../../domain/entities/Team/ITeamEntity";
import { ITeamMemberEntity } from "../../../domain/entities/TeamMember/ITeamMemberEntity";
import { ITeamMemberRepository } from "../../../domain/interfaces/repositories/TeamMember/ITeamMemberRepository";
import { UserRoles } from "../../../domain/enums/UserRole";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class CreateTeamUseCase implements ICreateTeamUseCase {
    constructor(
        @inject("ITeamRepository")
        private _teamRepo: ITeamRepository,

        @inject("IUserRepository")
        private _userRepo: IUserRepository,

        @inject("ITeamMemberRepository")
        private _teamMemberRepo: ITeamMemberRepository,
    ) {}

    async execute(dto: CreateTeamDTO): Promise<TeamResponseDTO> {
        const name = dto.name.trim();

        if (!name) {
            throw new AppError(
                TEAM_ERRORS.TEAM_NAME_REQUIRED,
                400
            );
        }

        const description = dto.description.trim();

        if (!description) {
            throw new AppError(
                TEAM_ERRORS.TEAM_DESCRIPTION_REQUIRED,
                400
            );
        }

        

        const existingTeam = await this._teamRepo.findByName(name);

        if (existingTeam && !existingTeam.isDeleted) {
            throw new AppError(
                TEAM_ERRORS.TEAM_ALREADY_EXISTS,
                409
            );
        }

        let leadUser = null;

        if (dto.lead) {
            leadUser = await this._userRepo.findById(dto.lead);

            if (!leadUser) {
                throw new AppError(
                    TEAM_ERRORS.TEAM_LEAD_NOT_FOUND,
                    404
                );
            }

            if (leadUser.role !== UserRoles.MEMBER) {
                throw new AppError(
                    TEAM_ERRORS.TEAM_LEAD_NOT_FOUND,
                    403
                );
            }

            const assignedUserIds =
                await this._teamMemberRepo.getAssignedUserIds();

            if (assignedUserIds.includes(leadUser._id!)) {
                throw new AppError(
                    TEAM_ERRORS.TEAM_LEAD_ALREADY_ASSIGNED,
                    409
                );
            }
        }

        const team: ITeamEntity = {
            name,
            description,
            lead: dto.lead || null,
            isDeleted: false,
            deletedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const createdTeam = await this._teamRepo.createTeam(team);

        if (dto.lead && leadUser) {
            const teamMember: ITeamMemberEntity = {
                teamId: createdTeam._id!,
                userId: dto.lead,
                joinedAt: new Date(),
            };

            await this._teamMemberRepo.addMember(teamMember);
        }

        return {
            id: createdTeam._id!,
            name: createdTeam.name,
            description: createdTeam.description,
            lead: leadUser
                ? {
                    id: createdTeam.lead!,
                    firstName: leadUser.firstName,
                    lastName: leadUser.lastName,
                }
                : null,
            createdAt: createdTeam.createdAt,
            updatedAt: createdTeam.updatedAt,
        };
    }
}
