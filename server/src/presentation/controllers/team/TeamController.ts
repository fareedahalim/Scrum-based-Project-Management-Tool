
import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";

import { ICreateTeamUseCase } from "../../../application/interface/team/ICreateTeamUseCase";
import { IGetTeamsUseCase } from "../../../application/interface/team/IGetTeamsUseCase";
import { IGetTeamByIdUseCase } from "../../../application/interface/team/IGetTeamByIdUseCase";
import { IUpdateTeamUseCase } from "../../../application/interface/team/IUpdateTeamUseCase";
import { IAddTeamMemberUseCase } from "../../../application/interface/team/IAddTeamMemberUseCase";
import { IRemoveTeamMemberUseCase } from "../../../application/interface/team/IRemoveTeamMemberUseCase";
import { IChangeTeamLeadUseCase } from "../../../application/interface/team/IChangeTeamLeadUseCase";
import { IGetTeamMembersUseCase } from "../../../application/interface/team/IGetTeamMembersUseCase";
import { IGetAvailableTeamMembersUseCase } from "../../../application/interface/team/IGetAvailableTeamMeamberUseCase";
import { IDeleteTeamUseCase } from "../../../application/interface/team/IDeleteTeamUseCase";
import { IGetMyTeamUseCase } from "../../../application/interface/team/IGetMyTeamUseCase";

import { CreateTeamDTO } from "../../../application/dtos/team/requestDTOs/CreateTeamDTO";
import { UpdateTeamDTO } from "../../../application/dtos/team/requestDTOs/UpdateTeamDTO";
import { AddTeamMemberDTO } from "../../../application/dtos/team/requestDTOs/AddTeamMemberDTO";
import { ChangeTeamLeadDTO } from "../../../application/dtos/team/requestDTOs/ChangeTeamLeadDTO";

import { MESSAGES } from "../../../domain/constants/messages";
import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { TEAM_ERRORS } from "../../../domain/constants/errorMessages";

import { AuthRequest } from "../../middlewares/auth/authMiddleware";
import { sendSuccess, sendError } from "../../../shared/utils/apiResponse";
import logger from "../../../config/logger";

@injectable()
export class TeamController {
    constructor(
        @inject("ICreateTeamUseCase")
        private readonly _createTeamUseCase: ICreateTeamUseCase,

        @inject("IGetTeamsUseCase")
        private readonly _getTeamsUseCase: IGetTeamsUseCase,

        @inject("IGetTeamByIdUseCase")
        private readonly _getTeamByIdUseCase: IGetTeamByIdUseCase,

        @inject("IUpdateTeamUseCase")
        private readonly _updateTeamUseCase: IUpdateTeamUseCase,

        @inject("IAddTeamMemberUseCase")
        private readonly _addTeamMemberUseCase: IAddTeamMemberUseCase,

        @inject("IRemoveTeamMemberUseCase")
        private readonly _removeTeamMemberUseCase: IRemoveTeamMemberUseCase,

        @inject("IChangeTeamLeadUseCase")
        private readonly _changeTeamLeadUseCase: IChangeTeamLeadUseCase,

        @inject("IGetTeamMembersUseCase")
        private readonly _getTeamMembersUseCase: IGetTeamMembersUseCase,

        @inject("IGetAvailableTeamMembersUseCase")
        private readonly _getAvailableTeamMembersUseCase: IGetAvailableTeamMembersUseCase,

        @inject("IDeleteTeamUseCase")
        private readonly _deleteTeamUseCase: IDeleteTeamUseCase,

        @inject("IGetMyTeamUseCase")
        private readonly _getMyTeamUseCase: IGetMyTeamUseCase
    ) { }

    // Create Team
    createTeam = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const dto: CreateTeamDTO = req.body;

            const team = await this._createTeamUseCase.execute(dto);

            logger.info("Team created successfully");

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                MESSAGES.TEAM.TEAM_CREATED_SUCCESSFULLY,
                team
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_CREATION_FAILED;

            logger.error("Failed to create team", {
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Get Teams
    getTeams = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const userId = req.user!.userId;
            const role = req.user!.role;

            const teams = await this._getTeamsUseCase.execute(
                userId,
                role
            );

            logger.info("Teams fetched successfully", {
                userId,
                role,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAMS_FETCHED_SUCCESSFULLY,
                teams
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAMS_FETCH_FAILED;

            logger.error("Failed to fetch teams", {
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Get Team By ID
    getTeamById = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const teamId = req.params.teamId as string;

        try {
            const userId = req.user!.userId;
            const role = req.user!.role;

            const team = await this._getTeamByIdUseCase.execute(
                teamId,
                userId,
                role
            );

            logger.info("Team fetched successfully", {
                teamId,
                userId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAM_FETCHED_SUCCESSFULLY,
                team
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_FETCH_FAILED;

            logger.error("Failed to fetch team", {
                teamId,
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Update Team
    updateTeam = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const teamId = req.params.teamId as string;

        try {
            const dto: UpdateTeamDTO = req.body;

            const team = await this._updateTeamUseCase.execute(
                teamId,
                dto
            );

            logger.info("Team updated successfully", {
                teamId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAM_UPDATED_SUCCESSFULLY,
                team
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_UPDATION_FAILED;

            logger.error("Failed to update team", {
                teamId,
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Add Team Member
    addTeamMember = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const teamId = req.params.teamId as string;

        try {
            const dto: AddTeamMemberDTO = req.body;

            await this._addTeamMemberUseCase.execute(
                teamId,
                dto
            );

            logger.info("Team member added successfully", {
                teamId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                MESSAGES.TEAM.TEAM_MEMBER_ADDED_SUCCESSFULLY
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_MEMBER_ADD_FAILED;

            logger.error("Failed to add team member", {
                teamId,
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Remove Team Member
    removeTeamMember = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const teamId = req.params.teamId as string;
        const userId = req.params.userId as string;

        try {
            await this._removeTeamMemberUseCase.execute(
                teamId,
                userId
            );

            logger.info("Team member removed successfully", {
                teamId,
                userId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAM_MEMBER_REMOVED_SUCCESSFULLY
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_MEMBER_REMOVE_FAILED;

            logger.error("Failed to remove team member", {
                teamId,
                userId,
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Change Team Lead
    changeTeamLead = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const teamId = req.params.teamId as string;

        try {
            const dto: ChangeTeamLeadDTO = req.body;

            await this._changeTeamLeadUseCase.execute(
                teamId,
                dto
            );

            logger.info("Team lead changed successfully", {
                teamId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAM_LEAD_CHANGED_SUCCESSFULLY
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_LEAD_CHANGE_FAILED;

            logger.error("Failed to change team lead", {
                teamId,
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Get Team Members
    getTeamMembers = async (
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        const teamId = req.params.teamId as string;

        try {
            const members =
                await this._getTeamMembersUseCase.execute(teamId);

            logger.info("Team members fetched successfully", {
                teamId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAM_MEMBERS_FETCHED,
                members
            );
        } catch (error: unknown) {
            logger.error("Failed to fetch team members", {
                teamId,
                error:
                    error instanceof Error
                        ? error.message
                        : "Unknown error",
            });

            next(error);
        }
    };

    // Get Available Team Members
    getAvailableTeamMembers = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const users =
                await this._getAvailableTeamMembersUseCase.execute();

            logger.info("Available team members fetched successfully", {
                count: users.length,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.AVAILABLE_TEAM_MEMBERS_FETCHED_SUCCESSFULLY,
                users
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.AVAILABLE_TEAM_MEMBERS_FETCH_FAILED;

            logger.error("Failed to fetch available team members", {
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    // Delete Team
    deleteTeam = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const teamId = req.params.teamId as string;

        try {
            await this._deleteTeamUseCase.execute(teamId);

            logger.info("Team deleted successfully", {
                teamId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.TEAM_DELETED_SUCCESSFULLY
            );
        } catch (error: unknown) {
            const message =
                error instanceof Error
                    ? error.message
                    : TEAM_ERRORS.TEAM_DELETION_FAILED;

            const status =
                message === TEAM_ERRORS.TEAM_NOT_FOUND
                    ? HTTP_STATUS.NOT_FOUND
                    : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (status === HTTP_STATUS.NOT_FOUND) {
                logger.warn("Team not found during deletion", {
                    teamId,
                    error: message,
                });
            } else {
                logger.error("Failed to delete team", {
                    teamId,
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    // Get My Team
    getMyTeam = async (
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        const userId = req.user!.userId;

        try {
            const team = await this._getMyTeamUseCase.execute(userId);

            logger.info("User team fetched successfully", {
                userId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.TEAM.MY_TEAM_FETCHED_SUCCESSFULLY,
                team
            );
        } catch (error: unknown) {
            logger.error("Failed to fetch user's team", {
                userId,
                error:
                    error instanceof Error
                        ? error.message
                        : "Unknown error",
            });

            next(error);
        }
    };
}
