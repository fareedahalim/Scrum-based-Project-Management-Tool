
import { Request, Response } from "express";
import { inject, injectable } from "tsyringe";

import { ICreateProjectUseCase } from "../../../application/interface/project/ICreateProjectUseCase";
import { IUpdateProjectUseCase } from "../../../application/interface/project/IUpdateProjectUseCase";
import { IGetProjectByIdUseCase } from "../../../application/interface/project/IGetProjectByIdUseCase";
import { IArchiveProjectUseCase } from "../../../application/interface/project/IArchiveProjectUseCase";
import { IGetAllProjectsUseCase } from "../../../application/interface/project/IGetAllProjectUseCase";

import { IGetProjectMembersUseCase } from "../../../application/interface/project/IGetProjectMembersUseCase";
import { IAddProjectMemberUseCase } from "../../../application/interface/projectMember/IAddProjectMemberUseCase";
import { IUpdateProjectMemberUseCase } from "../../../application/interface/projectMember/IUpdateProjectMemberUseCase";
import { IRemoveProjectMemberUseCase } from "../../../application/interface/projectMember/IRemoveProjectMemberUseCase";
import { IGetAvailableProjectMembersUseCase } from "../../../application/interface/projectMember/IGetAvailableProjectMembersUseCase";

import { CreateProjectDTO } from "../../../application/dtos/project/requestDTOs/CreateProjectDTO";
import { UpdateProjectDTO } from "../../../application/dtos/project/requestDTOs/UpdateProjectDTO";
import { AddProjectMemberDTO } from "../../../application/dtos/projectMember/requestDTOs/AddProjectMemberDTO";

import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { MESSAGES } from "../../../domain/constants/messages";
import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { PROJECT_ERRORS } from "../../../domain/constants/errorMessages";

import { AuthRequest } from "../../middlewares/auth/authMiddleware";
import { sendSuccess, sendError } from "../../../shared/utils/apiResponse";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class ProjectController {
    constructor(
        @inject("ICreateProjectUseCase")
        private readonly _createProjectUseCase: ICreateProjectUseCase,

        @inject("IUpdateProjectUseCase")
        private readonly _updateProjectUseCase: IUpdateProjectUseCase,

        @inject("IGetProjectByIdUseCase")
        private readonly _getProjectByIdUseCase: IGetProjectByIdUseCase,

        @inject("IGetAllProjectsUseCase")
        private readonly _getAllProjectsUseCase: IGetAllProjectsUseCase,

        @inject("IArchiveProjectUseCase")
        private readonly _archiveProjectUseCase: IArchiveProjectUseCase,

        @inject("IGetProjectMembersUseCase")
        private readonly _getProjectMembersUseCase: IGetProjectMembersUseCase,

        @inject("IAddProjectMemberUseCase")
        private readonly _addProjectMemberUseCase: IAddProjectMemberUseCase,

        @inject("IUpdateProjectMemberUseCase")
        private readonly _updateProjectMemberUseCase: IUpdateProjectMemberUseCase,

        @inject("IRemoveProjectMemberUseCase")
        private readonly _removeProjectMemberUseCase: IRemoveProjectMemberUseCase,

        @inject("IGetAvailableProjectMembersUseCase")
        private readonly _getAvailableProjectMembersUseCase: IGetAvailableProjectMembersUseCase,
    ) { }

    // Create Project
    createProject = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const dto: CreateProjectDTO = req.body;
            const createdBy = req.user!.userId;

            const project =
                await this._createProjectUseCase.execute(
                    dto,
                    createdBy
                );

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                MESSAGES.PROJECT.PROJECT_CREATED_SUCCESSFULLY,
                project
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_CREATION_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            sendError(res, status, message);
        }
    };

    // Get All Projects
    getAllProjects = async (
        _req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projects =
                await this._getAllProjectsUseCase.execute();

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECTS_FETCHED_SUCCESSFULLY,
                projects
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECTS_FETCH_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            sendError(res, status, message);
        }
    };

    // Get Project By ID
    getProjectById = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;

            const project =
                await this._getProjectByIdUseCase.execute(projectId);

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECT_FETCHED_SUCCESSFULLY,
                project
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_FETCH_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            sendError(res, status, message);
        }
    };

    // Update Project
    updateProject = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const dto: UpdateProjectDTO = req.body;

            const project =
                await this._updateProjectUseCase.execute(
                    projectId,
                    dto
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECT_UPDATED_SUCCESSFULLY,
                project
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_UPDATION_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            sendError(res, status, message);
        }
    };

    // Archive Project
    archiveProject = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;

            const project =
                await this._archiveProjectUseCase.execute(projectId);

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECT_ARCHIVED_SUCCESSFULLY,
                project
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_ARCHIVE_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            sendError(res, status, message);
        }
    };

    // Get Project Members
    getProjectMembers = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;

            const members =
                await this._getProjectMembersUseCase.execute(projectId);

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECT_MEMBERS_FETCHED_SUCCESSFULLY,
                members
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_FETCH_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            sendError(res, status, message);
        }
    };

    // Add Project Member
    addProjectMember = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const dto: AddProjectMemberDTO = req.body;

            const membership =
                await this._addProjectMemberUseCase.execute(
                    projectId,
                    dto
                );

            sendSuccess(
                res,
                HTTP_STATUS.CREATED,
                MESSAGES.PROJECT.PROJECT_MEMBER_ADDED_SUCCESSFULLY,
                membership
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_MEMBER_ADD_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.BAD_REQUEST;

            sendError(res, status, message);
        }
    };

    // Update Project Member Role
    updateProjectMember = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const userId = req.params.userId as string;
            const scrumRole = req.body.scrumRole as ProjectScrumRole;

            const membership =
                await this._updateProjectMemberUseCase.execute(
                    projectId,
                    userId,
                    scrumRole
                );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECT_MEMBER_ROLE_UPDATED_SUCCESSFULLY,
                membership
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_MEMBER_UPDATE_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.BAD_REQUEST;

            sendError(res, status, message);
        }
    };

    // Remove Project Member
    removeProjectMember = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;
            const userId = req.params.userId as string;

            await this._removeProjectMemberUseCase.execute(
                projectId,
                userId
            );

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.PROJECT_MEMBER_REMOVED_SUCCESSFULLY
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.PROJECT_MEMBER_REMOVE_FAILED

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.BAD_REQUEST;

            sendError(res, status, message);
        }
    };

    // Get Available Project Members
    getAvailableProjectMembers = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        try {
            const projectId = req.params.projectId as string;

            const members =
                await this._getAvailableProjectMembersUseCase.execute(projectId);

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.PROJECT.AVAILABLE_PROJECT_MEMBERS_FETCHED_SUCCESSFULLY,
                members
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : PROJECT_ERRORS.AVAILABLE_PROJECT_MEMBERS_FETCH_FAILED;

            const status =
                error instanceof AppError
                    ? error.statusCode
                    : message === PROJECT_ERRORS.PROJECT_NOT_FOUND
                        ? HTTP_STATUS.NOT_FOUND
                        : HTTP_STATUS.BAD_REQUEST;

            sendError(res, status, message);
        }
    };
}
