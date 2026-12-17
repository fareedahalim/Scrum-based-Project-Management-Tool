import { container } from "tsyringe";
import { IRegisterUserCase } from "../../application/interface/auth/IRegisterUserUseCase";
import { RegisterUserUseCase } from "../../application/useCases/auth/RegisterUserUseCase";
import { ISendEmailOtpUseCase } from "../../application/interface/auth/ISendEmailOtpUseCase";
import { SendEmailOtpUseCase } from "../../application/useCases/auth/SendEmailOtpUseCase";
import { IVerifyEmailUseCase } from "../../application/interface/auth/IVerifyEmailUseCase";
import { VerifyEmailUseCase } from "../../application/useCases/auth/VerifyEmailUseCase";
import { IResendOtpUseCase } from "../../application/interface/auth/IResendOtpUseCase";
import { ResenedOtpUseCase } from "../../application/useCases/auth/ResendOtpUseCase";
import { ILoginUserUseCase } from "../../application/interface/auth/ILoginUserUseCase";
import { LoginUserUseCase } from "../../application/useCases/auth/LoginUserUseCase";
import { IRefreshTokenUseCase } from "../../application/interface/auth/IRefreshTokenUseCase";
import { RefreshTokenUseCase } from "../../application/useCases/auth/RefreshTokenUseCase";
import { ILogoutUserUseCase } from "../../application/interface/auth/ILogoutUserUseCase";
import { LogoutUserUseCase } from "../../application/useCases/auth/LogoutUserUseCase";
import { ICreateOrganizationUseCase } from "../../application/interface/organization/ICreateOrganizationUseCase";
import { CreateOrganizationUseCase } from "../../application/useCases/organization/CreateOrganizationUseCase";
import { GetOrganizationUseCase } from "../../application/useCases/organization/GetOrganiationUseCase";
import { IGetOrganizationUseCase } from "../../application/interface/organization/IGetOrganizationUseCase";
import { IUpdateOrganizationUseCase } from "../../application/interface/organization/IUpdateOrganizationUseCase";
import { UpdateOrganizationUseCase } from "../../application/useCases/organization/UpdateOrganization";
import { IForgotPasswordUserUseCase } from "../../application/interface/auth/IForgotPassword";
import { ForgotPasswordUserUseCase } from "../../application/useCases/auth/ForgotPasswordUserUseCase";
import { IVerifyResetOtpUseCase } from "../../application/interface/auth/IVerifyResetOtpUseCase";
import { VerifyResetOtpUseCase } from "../../application/useCases/auth/VerifyResetOtpUseCase";
import { IResetPasswordUseCase } from "../../application/interface/auth/IResetPasswordUseCase";
import { ResetPasswordUseCase } from "../../application/useCases/auth/ResetPasswordUseCase";
import { IGetUsersUseCase } from "../../application/interface/user/IGetUsersUseCase";
import { GetUsersUseCase } from "../../application/useCases/user/GetUsersUseCase";
import { IGetUserByIdUseCase } from "../../application/interface/user/IGetUserByIdUseCase";
import { GetUserByIdUseCase } from "../../application/useCases/user/GetUserByIdUseCase";
import { IUpdateUserUseCase } from "../../application/interface/user/IUpdateUserUseCase";
import { UpdatedUserUseCase } from "../../application/useCases/user/UpdateUserUseCase";
import { IActivateUserUseCase } from "../../application/interface/user/IActivateUserUseCase";
import { ActivateUserUseCase } from "../../application/useCases/user/ActivateUserUseCase";
import { IDeactivateUserUseCase } from "../../application/interface/user/IDeactivateUserUseCase";
import { DeactivateUserUseCase } from "../../application/useCases/user/DeactivateUserUseCase";
import { ICreateInvitationUseCase } from "../../application/interface/invitation/ICreateInvitationUseCase";
import { CreateInvitationUseCase } from "../../application/useCases/invitation/CreateInvitationUseCase";
import { IAcceptInvitationUseCase } from "../../application/interface/invitation/IAcceptInvitation";
import { AcceptInvitationUseCase } from "../../application/useCases/invitation/AcceptInvitationUseCase";
import { IGetInvitationsUseCase } from "../../application/interface/invitation/IGetInvitations";
import { GetInvitationsUseCase } from "../../application/useCases/invitation/GetInvitationUseCase";
import { IGoogleLoginUseCase } from "../../application/interface/auth/IGoogleLoginUseCase";
import { GoogleLoginUseCase } from "../../application/useCases/auth/GoogleLoginUseCase";
import { IResendInvitationUseCase } from "../../application/interface/invitation/IResendInvitationUseCase";
import { ResendInvitationUseCase } from "../../application/useCases/invitation/ResendInvitationUseCase";
import { ICancelInvitationUseCase } from "../../application/interface/invitation/ICancelInvitationUseCase";
import { CancelInvitationUseCase } from "../../application/useCases/invitation/CancelInvitationUseCase";
import { ICreateTeamUseCase } from "../../application/interface/team/ICreateTeamUseCase";
import { CreateTeamUseCase } from "../../application/useCases/team/CreateTeamUseCase";
import { IGetTeamByIdUseCase } from "../../application/interface/team/IGetTeamByIdUseCase";
import { GetTeamByIdUseCase } from "../../application/useCases/team/GetTeamByIdUseCase";
import { IGetTeamsUseCase } from "../../application/interface/team/IGetTeamsUseCase";
import { GetTeamsUseCase } from "../../application/useCases/team/GetTeamsUseCase";
import { IUpdateTeamUseCase } from "../../application/interface/team/IUpdateTeamUseCase";
import { UpdateTeamUseCase } from "../../application/useCases/team/UpdateTeamUseCase";
import { IAddTeamMemberUseCase } from "../../application/interface/team/IAddTeamMemberUseCase";
import { AddTeamMemberUseCase } from "../../application/useCases/team/AddTeamMemberUseCase";
import { IRemoveTeamMemberUseCase } from "../../application/interface/team/IRemoveTeamMemberUseCase";
import { RemoveTeamMemberUseCase } from "../../application/useCases/team/RemoveTeamMemberUseCase";
import { IChangeTeamLeadUseCase } from "../../application/interface/team/IChangeTeamLeadUseCase";
import { ChangeTeamLeadUseCase } from "../../application/useCases/team/ChangeTeamLeadUseCase";
import { IGetTeamMembersUseCase } from "../../application/interface/team/IGetTeamMembersUseCase";
import { GetTeamMembersUseCase } from "../../application/useCases/team/GetTeamMembersUseCase";
import { IGetAvailableTeamMembersUseCase } from "../../application/interface/team/IGetAvailableTeamMeamberUseCase";
import { GetAvailableTeamMembersUseCase } from "../../application/useCases/team/GetAvailableTeamMembersUseCase";
import { IDeleteTeamUseCase } from "../../application/interface/team/IDeleteTeamUseCase";
import { DeleteTeamUseCase } from "../../application/useCases/team/DeleteTeamUseCase";
import { IGetMyTeamUseCase } from "../../application/interface/team/IGetMyTeamUseCase";
import { GetMyTeamUseCase } from "../../application/useCases/team/GetMyTeamUseCase";
import { ICreateProjectUseCase } from "../../application/interface/project/ICreateProjectUseCase";
import { CreateProjectUseCase } from "../../application/useCases/project/CreateProjectUseCase";
import { IUpdateProjectUseCase } from "../../application/interface/project/IUpdateProjectUseCase";
import { UpdateProjectUseCase } from "../../application/useCases/project/UpdateProjectUseCase";
import { IGetProjectByIdUseCase } from "../../application/interface/project/IGetProjectByIdUseCase";
import { GetProjectByIdUseCase } from "../../application/useCases/project/GetProjectByIdUseCase";
import { GetAllProjectsUseCase } from "../../application/useCases/project/GetAllProjectsUseCase";
import { IGetAllProjectsUseCase } from "../../application/interface/project/IGetAllProjectUseCase";
import { IArchiveProjectUseCase } from "../../application/interface/project/IArchiveProjectUseCase";
import { ArchiveProjectUseCase } from "../../application/useCases/project/ArchiveProjectUseCase";
import { IGetProjectMembersUseCase } from "../../application/interface/project/IGetProjectMembersUseCase";
import { GetProjectMembersUseCase } from "../../application/useCases/project/GetProjectMembersUseCase";
import { IAddProjectMemberUseCase } from "../../application/interface/projectMember/IAddProjectMemberUseCase";
import { AddProjectMemberUseCase } from "../../application/useCases/projectMember/AddProjectMemberUseCase";
import { IUpdateProjectMemberUseCase } from "../../application/interface/projectMember/IUpdateProjectMemberUseCase";
import { UpdateProjectMemberUseCase } from "../../application/useCases/projectMember/UpdateProjectMemberUseCase";
import { IRemoveProjectMemberUseCase } from "../../application/interface/projectMember/IRemoveProjectMemberUseCase";
import { RemoveProjectMemberUseCase } from "../../application/useCases/projectMember/RemoveProjectMemberUseCase";
import { IGetAvailableProjectMembersUseCase } from "../../application/interface/projectMember/IGetAvailableProjectMembersUseCase";
import { GetAvailableProjectMembersUseCase } from "../../application/useCases/projectMember/GetAvailableProjectMembersUseCase";
import { ICreateEpicUseCase } from "../../application/interface/epic/ICreateEpicUseCase";
import { CreateEpicUseCase } from "../../application/useCases/epic/CreateEpicUseCase";
import { IUpdateEpicUseCase } from "../../application/interface/epic/IUpdateEpicUseCase";
import { UpdateEpicUseCase } from "../../application/useCases/epic/UpdateEpicUseCase";
import { IGetEpicsByProjectUseCase } from "../../application/interface/epic/IGetEpicsByProjectUseCase";
import { GetEpicsByProjectUseCase } from "../../application/useCases/epic/GetEpicsByProjectUseCase";
import { IArchiveEpicUseCase } from "../../application/interface/epic/IArchiveEpicUseCase";
import { ArchiveEpicUseCase } from "../../application/useCases/epic/ArchiveEpicUseCase";
import { ICreateStoryUseCase } from "../../application/interface/story/ICreateStoryUseCase";
import { CreateStoryUseCase } from "../../application/useCases/story/CreateStoryUseCase";
import { IUpdateStoryUseCase } from "../../application/interface/story/IUpdateStoryUseCase";
import { UpdateStoryUseCase } from "../../application/useCases/story/UpdateStoryUseCase";
import { IGetStoriesByProjectUseCase } from "../../application/interface/story/IGetStoriesByProjectUseCase";
import { GetStoriesByProjectUseCase } from "../../application/useCases/story/GetStoriesByProjectUseCase";
import { IArchiveStoryUseCase } from "../../application/interface/story/IArchiveStoryUseCase";
import { ArchiveStoryUseCase } from "../../application/useCases/story/ArchiveStoryUseCase";
import { GetStoriesByEpicUseCase } from "../../application/useCases/story/GetStoriesByEpicUseCase";
import { IGetStoriesByEpicUseCase } from "../../application/interface/story/IGetStoriesByEpicUseCase";
import { IGetNotificationsUseCase } from "../../application/interface/notification/IGetNotificationsUseCase";
import { GetNotificationsUseCase } from "../../application/useCases/notification/GetNotificationUseCase";
import { IMarkNotificationAsReadUseCase } from "../../application/interface/notification/IMarkNotificationAsReadUseCase";
import { MarkNotificationAsReadUseCase } from "../../application/useCases/notification/MarkNotificationAsReadUseCase";
import { IGetStoryByIdUseCase } from "../../application/interface/story/IGetStoryByIdUseCase";
import { GetStoryByIdUseCase } from "../../application/useCases/story/GetStoryByIdUseCase";
import { ICreateSprintPlanningUseCase } from "../../application/interface/meeting/ICreateSprintPlanningMeetingUseCase";
import { CreateSprintPlanningMeetingUseCase } from "../../application/useCases/meeting/CreateSprintPlanningMeetingUseCase";
import { IMarkAllNotificationsAsReadUseCase } from "../../application/interface/notification/IMarkAllNotificationsAsReadUseCase";
import { MarkAllNotificationsAsReadUseCase } from "../../application/useCases/notification/MarkAllNotificationsAsReadUseCase";
import { IGetSprintPlanningMeetingUseCase } from "../../application/interface/meeting/IGetSprintPlanningMeetingUseCase";
import { GetSprintPlanningMeetingUseCase } from "../../application/useCases/meeting/GetSprintPlanningMeetingUseCase";
import { IUpdateSprintPlanningMeetingUseCase } from "../../application/interface/meeting/IUpdateSprintPlanningMeetingUseCase";
import { UpdateSprintPlanningMeetingUseCase } from "../../application/useCases/meeting/UpdateSprintPlanningMeetingUseCase";
import { ICancelSprintPlanningMeetingUseCase } from "../../application/interface/meeting/ICancelSprintPlanningMeetingUseCase";
import { CancelSprintPlanningMeetingUseCase } from "../../application/useCases/meeting/CancelSprintPlanningMeetingUseCase";
import { IGetSprintPlanningMeetingsByProjectUseCase } from "../../application/interface/meeting/IGetSprintPlanningMeetingsByProjectUseCase";
import { GetSprintPlanningMeetingsByProjectUseCase } from "../../application/useCases/meeting/GetSprintPlanningMeetingsByProjectUseCase";
import { ICreateSprintUseCase } from "../../application/interface/sprint/ICreateSprintUseCase";
import { CreateSprintUseCase } from "../../application/useCases/sprint/CreateSprintUseCase";
import { IGetSprintsByProjectUseCase } from "../../application/interface/sprint/IGetSprintsByProjectUseCase";
import { GetSprintsByProjectUseCase } from "../../application/useCases/sprint/GetSprintsByProjectUseCase";
import { IGetSprintByIdUseCase } from "../../application/interface/sprint/IGetSprintByIdUseCase";
import { GetSprintByIdUseCase } from "../../application/useCases/sprint/GetSprintByIdUseCase";
import { IGetSprintBacklogUseCase } from "../../application/interface/sprint/IGetSprintBacklogUseCase";
import { GetSprintBacklogUseCase } from "../../application/useCases/sprint/GetSprintBacklogUseCase";
import { IAddStoryToSprintUseCase } from "../../application/interface/sprint/IAddStoryToSprintUseCase";
import { AddStoryToSprintUseCase } from "../../application/useCases/sprint/AddStoryToSprintUseCase";
import { IRemoveStoryFromSprintUseCase } from "../../application/interface/sprint/IRemoveStoryFromSprintUseCase";
import { RemoveStoryFromSprintUseCase } from "../../application/useCases/sprint/RemoveStoryFromSprintUseCase";
import { IGetAvailableStoriesForSprintUseCase } from "../../application/interface/sprint/IGetAvailableStoriesForSprintUseCase";
import { GetAvailableStoriesForSprintUseCase } from "../../application/useCases/sprint/GetAvailableStoriesForSprintUseCase";
import { IStartSprintUseCase } from "../../application/interface/sprint/IStartSprintUseCase";
import { StartSprintUseCase } from "../../application/useCases/sprint/StartSprintUseCase";
import { ICompleteSprintUseCase } from "../../application/interface/sprint/ICompleteSprintUseCase";
import { CompleteSprintUseCase } from "../../application/useCases/sprint/CompleteSprintUseCase";
import { ICreateTaskUseCase } from "../../application/interface/task/ICreateTaskUseCase";
import { CreateTaskUseCase } from "../../application/useCases/task/CreateTaskUseCase";
import { IGetTasksByStoryUseCase } from "../../application/interface/task/IGetTasksByStoryUseCase";
import { GetTasksByStoryUseCase } from "../../application/useCases/task/GetTasksByStoryUseCase";
import { IAssignTaskUseCase } from "../../application/interface/task/IAssignTaskUseCase";
import { AssignTaskUseCase } from "../../application/useCases/task/AssignTaskUseCase";
import { IUpdateTaskUseCase } from "../../application/interface/task/IUpdateTaskUseCase";
import { UpdateTaskUseCase } from "../../application/useCases/task/UpdateTaskUseCase";
import { IUpdateTaskStatusUseCase } from "../../application/interface/task/IUpdateTaskStatusUseCase";
import { UpdateTaskStatusUseCase } from "../../application/useCases/task/UpdateTaskStatusUseCase";
import { ICreateCommentUseCase } from "../../application/interface/task/comment/ICreateCommentUseCase";
import { CreateCommentUseCase } from "../../application/useCases/task/comments/CreateCommentUseCase";
import { IGetCommentsByTaskUseCase } from "../../application/interface/task/comment/IGetCommentsByTaskUseCase";
import { GetCommentsByTaskUseCase } from "../../application/useCases/task/comments/GetCommentsByTaskUseCase";
import { IUpdateCommentUseCase } from "../../application/interface/task/comment/IUpdateCommentUseCase";
import { UpdateCommentUseCase } from "../../application/useCases/task/comments/UpdateCommentUseCase";
import { IDeleteCommentUseCase } from "../../application/interface/task/comment/IDeleteCommentUseCase";
import { DeleteCommentUseCase } from "../../application/useCases/task/comments/DeleteCommentUseCase";
import { IGetDeveloperTasksUseCase } from "../../application/interface/task/IGetDeveloperTasksUseCase";
import { GetDeveloperTasksUseCase } from "../../application/useCases/task/GetDeveloperTasksUseCase";
import { IGetTasksBySprintUseCase } from "../../application/interface/task/IGetTasksBySprintUseCase";
import { GetTasksBySprintUseCase } from "../../application/useCases/task/GetTasksBySprintUseCase";
import { IGetTasksByProjectUseCase } from "../../application/interface/task/IGetTasksByProjectUseCase";
import { GetTasksByProjectUseCase } from "../../application/useCases/task/GetTasksByProjectUseCase";
import { IUpdateStoryAcceptanceUseCase } from "../../application/interface/story/IUpdateStoryAcceptanceUseCase";
import { UpdateStoryAcceptanceUseCase } from "../../application/useCases/story/UpdateStoryAcceptanceUseCase";
import { IUpdateAcceptanceCriterionUseCase } from "../../application/interface/story/IUpdateAcceptanceCriterionUseCase";
import { UpdateAcceptanceCriterionUseCase } from "../../application/useCases/story/UpdateAcceptanceCriterionUseCase";
import { IGetSprintReportUseCase } from "../../application/interface/sprint/IGetSprintReportUseCase";
import { GetSprintReportUseCase } from "../../application/useCases/sprint/GetSprintReportUseCase";

export class UseCaseModule {
    static registerModule(): void {

        container.register<IRegisterUserCase>('IRegisterUserUseCase', {
            useClass: RegisterUserUseCase
        })

        container.register<ISendEmailOtpUseCase>('ISendEmailOtpUseCase', {
            useClass: SendEmailOtpUseCase
        })

        container.register<IVerifyEmailUseCase>('IVerifyEmailUseCase', {
            useClass: VerifyEmailUseCase
        })

        container.register<IResendOtpUseCase>('IResendOtpUseCase', {
            useClass: ResenedOtpUseCase
        })

        container.register<ILoginUserUseCase>('ILoginUseCase', {
            useClass: LoginUserUseCase
        })

        container.register<IRefreshTokenUseCase>('IRefreshTokenUseCase', {
            useClass: RefreshTokenUseCase
        })

        container.register<ILogoutUserUseCase>('ILogoutUserUseCase', {
            useClass: LogoutUserUseCase
        })

        container.register<ICreateOrganizationUseCase>('ICreateOrganizationUseCase', {
            useClass: CreateOrganizationUseCase
        })

        container.register<IGetOrganizationUseCase>('IGetOrganizationUseCase', {
            useClass: GetOrganizationUseCase
        })

        container.register<IUpdateOrganizationUseCase>('IUpdateOrganizationUseCase', {
            useClass: UpdateOrganizationUseCase
        })

        container.register<IForgotPasswordUserUseCase>("IForgotPasswordUserUseCase", {
            useClass: ForgotPasswordUserUseCase
        })

        container.register<IVerifyResetOtpUseCase>("IVerifyResetOtpUseCase", {
            useClass: VerifyResetOtpUseCase

        })

        container.register<IResetPasswordUseCase>("IResetPasswordUseCase", {
            useClass: ResetPasswordUseCase

        })

        container.register<IGetUsersUseCase>("IGetUsersUseCase", {
            useClass: GetUsersUseCase

        })

        container.register<IGetUserByIdUseCase>("IGetUserByIdUseCase", {
            useClass: GetUserByIdUseCase

        })

        container.register<IUpdateUserUseCase>("IUpdateUserUseCase", {
            useClass: UpdatedUserUseCase

        })

        container.register<IActivateUserUseCase>("IActivateUserUseCase", {
            useClass: ActivateUserUseCase

        })
        container.register<IDeactivateUserUseCase>("IDeactivateUserUseCase", {
            useClass: DeactivateUserUseCase

        })
        container.register<ICreateInvitationUseCase>("ICreateInvitationUseCase", {
            useClass: CreateInvitationUseCase

        })

        container.register<IAcceptInvitationUseCase>("IAcceptInvitationUseCase", {
            useClass: AcceptInvitationUseCase

        })

        container.register<IGetInvitationsUseCase>("IGetInvitationsUseCase", {
            useClass: GetInvitationsUseCase

        })

        container.register<IGoogleLoginUseCase>("IGoogleLoginUseCase", {
            useClass: GoogleLoginUseCase

        })

        container.register<IResendInvitationUseCase>("IResendInvitationUseCase", {
            useClass: ResendInvitationUseCase

        })

        container.register<ICancelInvitationUseCase>("ICancelInvitationUseCase", {
            useClass: CancelInvitationUseCase

        })

        container.register<ICreateTeamUseCase>("ICreateTeamUseCase", {
            useClass: CreateTeamUseCase

        })

        container.register<IGetTeamByIdUseCase>("IGetTeamByIdUseCase", {
            useClass: GetTeamByIdUseCase

        })

        container.register<IGetTeamsUseCase>("IGetTeamsUseCase", {
            useClass: GetTeamsUseCase

        })

        container.register<IUpdateTeamUseCase>("IUpdateTeamUseCase", {
            useClass: UpdateTeamUseCase

        })

        container.register<IAddTeamMemberUseCase>("IAddTeamMemberUseCase", {
            useClass: AddTeamMemberUseCase

        })

        container.register<IRemoveTeamMemberUseCase>("IRemoveTeamMemberUseCase", {
            useClass: RemoveTeamMemberUseCase

        })

        container.register<IChangeTeamLeadUseCase>("IChangeTeamLeadUseCase", {
            useClass: ChangeTeamLeadUseCase

        })

        container.register<IGetTeamMembersUseCase>("IGetTeamMembersUseCase", {
            useClass: GetTeamMembersUseCase

        })

        container.register<IGetAvailableTeamMembersUseCase>("IGetAvailableTeamMembersUseCase", {
            useClass: GetAvailableTeamMembersUseCase

        })

        container.register<IDeleteTeamUseCase>("IDeleteTeamUseCase", {
            useClass: DeleteTeamUseCase

        })

        container.register<IGetMyTeamUseCase>("IGetMyTeamUseCase", {
            useClass: GetMyTeamUseCase

        })

        container.register<ICreateProjectUseCase>("ICreateProjectUseCase", {
            useClass: CreateProjectUseCase

        })

        container.register<IUpdateProjectUseCase>("IUpdateProjectUseCase", {
            useClass: UpdateProjectUseCase

        })

        container.register<IGetProjectByIdUseCase>("IGetProjectByIdUseCase", {
            useClass: GetProjectByIdUseCase

        })

        container.register<IGetAllProjectsUseCase>("IGetAllProjectsUseCase", {
            useClass: GetAllProjectsUseCase

        })

        container.register<IArchiveProjectUseCase>("IArchiveProjectUseCase", {
            useClass: ArchiveProjectUseCase,
        });
        container.register<IArchiveProjectUseCase>("IArchiveProjectUseCase", {
            useClass: ArchiveProjectUseCase,
        });

        container.register<IGetProjectMembersUseCase>("IGetProjectMembersUseCase", {
            useClass: GetProjectMembersUseCase,
        });

        container.register<IAddProjectMemberUseCase>("IAddProjectMemberUseCase", {
            useClass: AddProjectMemberUseCase,
        });

        container.register<IUpdateProjectMemberUseCase>("IUpdateProjectMemberUseCase", {
            useClass: UpdateProjectMemberUseCase,
        });

        container.register<IRemoveProjectMemberUseCase>("IRemoveProjectMemberUseCase", {
            useClass: RemoveProjectMemberUseCase,
        });

        container.register<IGetAvailableProjectMembersUseCase>("IGetAvailableProjectMembersUseCase", {
            useClass: GetAvailableProjectMembersUseCase,
        });

        ////epic
        container.register<ICreateEpicUseCase>("ICreateEpicUseCase", {
            useClass: CreateEpicUseCase,
        });

        container.register<IUpdateEpicUseCase>("IUpdateEpicUseCase", {
            useClass: UpdateEpicUseCase,
        });

        container.register<IGetEpicsByProjectUseCase>("IGetEpicsByProjectUseCase", {
            useClass: GetEpicsByProjectUseCase,
        });

        //story

        container.register<IArchiveEpicUseCase>("IArchiveEpicUseCase", {
            useClass: ArchiveEpicUseCase,
        });

        container.register<ICreateStoryUseCase>("ICreateStoryUseCase", {
            useClass: CreateStoryUseCase,
        });

        container.register<IUpdateStoryUseCase>("IUpdateStoryUseCase", {
            useClass: UpdateStoryUseCase,
        });

        container.register<IGetStoriesByProjectUseCase>("IGetStoriesByProjectUseCase", {
            useClass: GetStoriesByProjectUseCase,
        });
        container.register<IGetStoriesByEpicUseCase>("IGetStoriesByEpicUseCase", {
            useClass: GetStoriesByEpicUseCase,
        });

        container.register<IArchiveStoryUseCase>("IArchiveStoryUseCase", {
            useClass: ArchiveStoryUseCase,
        });

        container.register<IGetStoryByIdUseCase>("IGetStoryByIdUseCase", {
            useClass: GetStoryByIdUseCase,
        });
        container.register<IUpdateStoryAcceptanceUseCase>("IUpdateStoryAcceptanceUseCase", {
            useClass: UpdateStoryAcceptanceUseCase,
        });

        container.register<IUpdateAcceptanceCriterionUseCase>(
            "IUpdateAcceptanceCriterionUseCase",
            {
                useClass: UpdateAcceptanceCriterionUseCase,
            }
        );

        //notification
        container.register<IGetNotificationsUseCase>("IGetNotificationsUseCase", {
            useClass: GetNotificationsUseCase,
        });

        container.register<IMarkNotificationAsReadUseCase>("IMarkNotificationAsReadUseCase", {
            useClass: MarkNotificationAsReadUseCase,
        });
        container.register<IMarkAllNotificationsAsReadUseCase>("IMarkAllNotificationsAsReadUseCase", {
            useClass: MarkAllNotificationsAsReadUseCase,
        });


        ///meeting
        container.register<ICreateSprintPlanningUseCase>("ICreateSprintPlanningUseCase", {
            useClass: CreateSprintPlanningMeetingUseCase,
        });

        container.register<IGetSprintPlanningMeetingUseCase>("IGetSprintPlanningMeetingUseCase", {
            useClass: GetSprintPlanningMeetingUseCase,

        });

        container.register<IUpdateSprintPlanningMeetingUseCase>("IUpdateSprintPlanningMeetingUseCase", {
            useClass: UpdateSprintPlanningMeetingUseCase,

        });

        container.register<IGetSprintPlanningMeetingsByProjectUseCase>("IGetSprintPlanningMeetingsByProjectUseCase", {
            useClass: GetSprintPlanningMeetingsByProjectUseCase,

        });


        container.register<ICancelSprintPlanningMeetingUseCase>(
            "ICancelSprintPlanningMeetingUseCase",
            {
                useClass: CancelSprintPlanningMeetingUseCase,
            }
        );

        // sprint

        container.register<ICreateSprintUseCase>(
            "ICreateSprintUseCase",
            {
                useClass: CreateSprintUseCase,
            }
        );

        container.register<IGetSprintsByProjectUseCase>(
            "IGetSprintsByProjectUseCase",
            {
                useClass: GetSprintsByProjectUseCase,
            }
        );

        container.register<IGetSprintByIdUseCase>(
            "IGetSprintByIdUseCase",
            {
                useClass: GetSprintByIdUseCase,
            }
        );

        container.register<IGetSprintBacklogUseCase>(
            "IGetSprintBacklogUseCase",
            {
                useClass: GetSprintBacklogUseCase,
            }
        );

        container.register<IAddStoryToSprintUseCase>(
            "IAddStoryToSprintUseCase",
            {
                useClass: AddStoryToSprintUseCase,
            }
        );

        container.register<IRemoveStoryFromSprintUseCase>(
            "IRemoveStoryFromSprintUseCase",
            {
                useClass: RemoveStoryFromSprintUseCase,
            }
        );

        container.register<IGetAvailableStoriesForSprintUseCase>(
            "IGetAvailableStoriesForSprintUseCase",
            {
                useClass: GetAvailableStoriesForSprintUseCase,
            }
        );

        container.register<IStartSprintUseCase>(
            "IStartSprintUseCase",
            {
                useClass: StartSprintUseCase,
            }
        );

        container.register<ICompleteSprintUseCase>(
            "ICompleteSprintUseCase",
            {
                useClass: CompleteSprintUseCase,
            }
        );

        container.register<IGetSprintReportUseCase>(
            "IGetSprintReportUseCase",
            {
                useClass: GetSprintReportUseCase,
            }
        );

        //tasks

        container.register<ICreateTaskUseCase>(
            "ICreateTaskUseCase",
            {
                useClass: CreateTaskUseCase,
            }
        );

        container.register<IGetTasksByStoryUseCase>(
            "IGetTasksByStoryUseCase",
            {
                useClass: GetTasksByStoryUseCase,
            }
        );

        container.register<IAssignTaskUseCase>("IAssignTaskUseCase", {
            useClass: AssignTaskUseCase,
        });

        container.register<IUpdateTaskUseCase>("IUpdateTaskUseCase", {
            useClass: UpdateTaskUseCase,
        });

        container.register<IUpdateTaskStatusUseCase>(
            "IUpdateTaskStatusUseCase",
            {
                useClass: UpdateTaskStatusUseCase,
            }
        );

        container.register<IGetDeveloperTasksUseCase>(
            "IGetDeveloperTasksUseCase",
            {
                useClass: GetDeveloperTasksUseCase,
            }
        );

        container.register<IGetTasksBySprintUseCase>(
            "IGetTasksBySprintUseCase",
            {
                useClass: GetTasksBySprintUseCase,
            }
        );

        container.register<IGetTasksByProjectUseCase>(
            "IGetTasksByProjectUseCase",
            {
                useClass: GetTasksByProjectUseCase,
            }
        );


        // Comment use cases

        container.register<ICreateCommentUseCase>(
            "ICreateCommentUseCase",
            {
                useClass: CreateCommentUseCase,
            }
        );

        container.register<IGetCommentsByTaskUseCase>(
            "IGetCommentsByTaskUseCase",
            {
                useClass: GetCommentsByTaskUseCase,
            }
        );

        container.register<IUpdateCommentUseCase>(
            "IUpdateCommentUseCase",
            {
                useClass: UpdateCommentUseCase,
            }
        );

        container.register<IDeleteCommentUseCase>(
            "IDeleteCommentUseCase",
            {
                useClass: DeleteCommentUseCase,
            }
        );





    }
}