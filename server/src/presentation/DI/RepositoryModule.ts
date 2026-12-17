import { container } from "tsyringe";
import { IUserRepository } from "../../domain/interfaces/repositories/User/IUserRepository";
import { IOtpRepository } from "../../domain/interfaces/repositories/Otp/IOtpRepository";
import { OtpRedisRepository } from "../../infrastructure/service/OtpRedisRepository";
import { UserRepository } from "../../infrastructure/database/repositories/User/UserRepository";
import { ITokenBlacklistRepository } from "../../domain/interfaces/repositories/JwtBlackList/ITokenBlacklistRepository";
import { RedisTokenBlacklistRepository } from "../../infrastructure/database/repositories/JwtBlockedList/RedisTokenBlacklistRepository";
import { IOrganizationRepository } from "../../domain/interfaces/repositories/Organization/IOrganizationRepository";
import { OrganizationRepository } from "../../infrastructure/database/repositories/Organization/OrganizationRepository";
import { IInvitationRepository } from "../../domain/interfaces/repositories/Invitation/IInvitationRepository";
import { IInvitationRedisRepository } from "../../domain/interfaces/repositories/Invitation/IInvitationRedisRepository";
import { InvitationRedisRepository } from "../../infrastructure/database/repositories/invitation/InvitationRedisRepository";
import { InvitationRepository } from "../../infrastructure/database/repositories/invitation/InvitationRepository";
import { ITeamRepository } from "../../domain/interfaces/repositories/Team/ITeamRepository";
import { TeamRepository } from "../../infrastructure/database/repositories/Team/TeamRepository";
import { ITeamMemberRepository } from "../../domain/interfaces/repositories/TeamMember/ITeamMemberRepository";
import { TeamMemberRepository } from "../../infrastructure/database/repositories/TeamMember/TeamMemberRepository";
import { IProjectRepository } from "../../domain/interfaces/repositories/Project/IProjectRepository";
import { ProjectRepository } from "../../infrastructure/database/repositories/Project/ProjectRepository";
import { IProjectMemberRepository } from "../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { ProjectMemberRepository } from "../../infrastructure/database/repositories/ProjectMember/ProjectMemberRepository";
import { IEpicRepository } from "../../domain/interfaces/repositories/Epic/IEpicRepository";
import { EpicRepository } from "../../infrastructure/database/repositories/Epic/EpicRepository";
import { IStoryRepository } from "../../domain/interfaces/repositories/Story/IStoryRepository";
import { StoryRepository } from "../../infrastructure/database/repositories/Story/StoryRepository";
import { INotificationRepository } from "../../domain/interfaces/repositories/Notification/INotificationRepository";
import { NotificationRepository } from "../../infrastructure/database/repositories/Notification/NotificationRepository";
import { ISprintPlanningMeetingRepository } from "../../domain/interfaces/repositories/Meeting/ISprintPlanningMeetingRepository";
import { SprintPlanningMeetingRepository } from "../../infrastructure/database/repositories/Meeting/SprintPlanningMeetingRepository";
import { ISprintRepository } from "../../domain/interfaces/repositories/Sprint/ISprintRepository";
import { SprintRepository } from "../../infrastructure/database/repositories/Sprint/SprintRepository";
import { ITaskRepository } from "../../domain/interfaces/repositories/Task/ITaskRepository";
import { TaskRepository } from "../../infrastructure/database/repositories/Task/TaskRepository";
import { CommentRepository } from "../../infrastructure/database/repositories/Task/CommentRepository";
import { ICommentRepository } from "../../domain/interfaces/repositories/Task/ICommentRepository";

export class RepositoryModule {
    static registerModules(): void {

        container.register<IUserRepository>('IUserRepository', {
            useClass: UserRepository
        })

        container.register<IOtpRepository>('IOtpRepository', {
            useClass: OtpRedisRepository
        })

        container.register<ITokenBlacklistRepository>('ITokenBlacklistRepository', {
            useClass: RedisTokenBlacklistRepository
        })
        container.register<IOrganizationRepository>('IOrganizationRepository', {
            useClass: OrganizationRepository
        })

        container.register<IInvitationRedisRepository>('IInvitationRedisRepository', {
            useClass: InvitationRedisRepository
        })

        container.register<IInvitationRepository>('IInvitationRepository', {
            useClass: InvitationRepository
        })

        container.register<ITeamRepository>('ITeamRepository', {
            useClass: TeamRepository
        })

        container.register<ITeamMemberRepository>('ITeamMemberRepository', {
            useClass: TeamMemberRepository
        })

        container.register<IProjectRepository>('IProjectRepository', {
            useClass: ProjectRepository
        })
        container.register<IProjectMemberRepository>('IProjectMemberRepository', {
            useClass: ProjectMemberRepository
        })

        container.register<IEpicRepository>('IEpicRepository', {
            useClass: EpicRepository
        })

        container.register<IStoryRepository>("IStoryRepository", {
            useClass: StoryRepository
        })

        container.register<INotificationRepository>("INotificationRepository", {
            useClass: NotificationRepository
        })

        //SprintPlanningMeetingRepository
        container.register<ISprintPlanningMeetingRepository>("ISprintPlanningMeetingRepository", {
            useClass: SprintPlanningMeetingRepository
        })

        container.register<ISprintRepository>("ISprintRepository", {
            useClass: SprintRepository
        })

        container.register<ITaskRepository>("ITaskRepository", {
            useClass: TaskRepository
        });

        container.register<ICommentRepository>("ICommentRepository", {
            useClass: CommentRepository
        });






    }
}