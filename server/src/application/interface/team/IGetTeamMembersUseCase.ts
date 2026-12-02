import { UserRoles } from "../../../domain/enums/UserRole";
import { TeamMemberResponseDTO } from "../../dtos/team/responseDTOs/TeamMemberResponseDTO";

export interface IGetTeamMembersUseCase {
 execute(
    teamId: string,
    userId: string,
    role: UserRoles
): Promise<TeamMemberResponseDTO[]>;
}