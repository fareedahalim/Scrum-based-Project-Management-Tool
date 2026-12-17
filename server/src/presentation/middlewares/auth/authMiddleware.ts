import { Request, Response, NextFunction } from "express";
import { inject, injectable } from "tsyringe";

import { IJwtService } from "../../../domain/interfaces/services/IJwtService";


import {
  ERROR_MESSAGES,
  USER_ERRORS,
} from "../../../domain/constants/errorMessages";

import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { JwtPayload } from "../../../domain/entities/Jwt/IJwtPayload";
import { ITokenBlacklistRepository } from "../../../domain/interfaces/repositories/JwtBlackList/ITokenBlacklistRepository";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";
import { ProjectScrumRole } from "../../../domain/enums/ProjectScrumRole";
import { IProjectMemberRepository } from "../../../domain/interfaces/repositories/ProjectMember/IProjectMemberRepository";
import { UserRoles } from "../../../domain/enums/UserRole";
import { ProjectMemberStatus } from "../../../domain/enums/ProjectMemberStatus";

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

@injectable()
export class AuthMiddleware {
  constructor(
    @inject("IJwtService")
    private readonly _jwtService: IJwtService,

    @inject("ITokenBlacklistRepository")
    private readonly _blacklistRepo: ITokenBlacklistRepository,

    @inject("IUserRepository")
    private readonly _userRepository: IUserRepository,

    @inject("IProjectMemberRepository")
    private readonly _projectMemberRepository: IProjectMemberRepository,

  ) { }

  authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // 1. Get Authorization header
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: ERROR_MESSAGES.UNAUTHORIZED,
        });
        return;
      }

      // 2. Extract token
      const token = authHeader.split(" ")[1];

      if (!token) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: ERROR_MESSAGES.INVALID_TOKEN,
        });
        return;
      }

      // 3. Check whether token is blacklisted
      const isBlacklisted = await this._blacklistRepo.isBlacklisted(token);

      if (isBlacklisted) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: ERROR_MESSAGES.TOKEN_REVOKED,
        });
        return;
      }

      // 4. Verify JWT
      const payload = this._jwtService.verifyAccessToken(token);

      if (!payload) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: ERROR_MESSAGES.INVALID_TOKEN,
        });
        return;
      }

      // 5. Find user from database
      const user = await this._userRepository.findById(payload.userId);

      if (!user) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: USER_ERRORS.USER_NOT_FOUND,
        });
        return;
      }

      // 6. Check whether user is active
      if (!user.isActive) {
        res.status(HTTP_STATUS.FORBIDDEN).json({
          message: USER_ERRORS.USER_NOT_ACTIVE,
        });
        return;
      }

      // 7. Attach authenticated user information to request
      req.user = payload;

      // 8. Continue to controller
      next();
    } catch {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        message: ERROR_MESSAGES.INVALID_TOKEN,
      });
    }
  };


  authorizeAdmin = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      if (!req.user) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: ERROR_MESSAGES.UNAUTHORIZED,
        });
        return;
      }

      if (req.user.role !== UserRoles.ADMIN) {
        res.status(HTTP_STATUS.FORBIDDEN).json({
          message: ERROR_MESSAGES.FORBIDDEN,
        });
        return;
      }

      next();
    } catch {
      res.status(HTTP_STATUS.FORBIDDEN).json({
        message: ERROR_MESSAGES.FORBIDDEN,
      });
    }
  };


  authorizeProjectRole = (requiredRoles: ProjectScrumRole | ProjectScrumRole[]) => {
    return async (
      req: AuthRequest,
      res: Response,
      next: NextFunction
    ): Promise<void> => {
      try {
        // 1. Ensure the user is authenticated
        if (!req.user) {
          res.status(HTTP_STATUS.UNAUTHORIZED).json({
            message: ERROR_MESSAGES.UNAUTHORIZED,
          });
          return;
        }

        // 2. Get the project ID from the route
        const projectId = req.params.projectId as string;
        if (!projectId) {
          res.status(HTTP_STATUS.BAD_REQUEST).json({
            message: "Project ID is required.",
          });
          return;
        }

        // 3. Find the user's active membership
        const membership =
          await this._projectMemberRepository.findMembership(
            projectId,
            req.user.userId
          );

        if (
          !membership ||
          membership.status !== ProjectMemberStatus.ACTIVE
        ) {
          res.status(HTTP_STATUS.FORBIDDEN).json({
            message: ERROR_MESSAGES.FORBIDDEN,
          });
          return;
        }

        // 4. Convert a single role into an array
        const allowedRoles = Array.isArray(requiredRoles)
          ? requiredRoles
          : [requiredRoles];

        // 5. Check whether the user's role is allowed
        if (!allowedRoles.includes(membership.scrumRole)) {
          res.status(HTTP_STATUS.FORBIDDEN).json({
            message: ERROR_MESSAGES.FORBIDDEN,
          });
          return;
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  };


  // authorizeProjectRole = (requiredRole: ProjectScrumRole) => {
  //   return async (
  //     req: AuthRequest,
  //     res: Response,
  //     next: NextFunction
  //   ): Promise<void> => {
  //     try {
  //       // 1. Ensure the user is authenticated
  //       if (!req.user) {
  //         res.status(HTTP_STATUS.UNAUTHORIZED).json({
  //           message: ERROR_MESSAGES.UNAUTHORIZED,
  //         });
  //         return;
  //       }

  //       // 2. Get the project ID from the route
  //       const projectId = req.params.projectId;

  //       if (!projectId) {
  //         res.status(HTTP_STATUS.BAD_REQUEST).json({
  //           message: "Project ID is required.",
  //         });
  //         return;
  //       }

  //       // 3. Find the user's active membership in this project
  //       const membership =
  //         await this._projectMemberRepository.findMembership(
  //           projectId as string,
  //           req.user.userId
  //         );

  //       if (
  //         !membership ||
  //         membership.status !== ProjectMemberStatus.ACTIVE
  //       ) {
  //         res.status(HTTP_STATUS.FORBIDDEN).json({
  //           message: ERROR_MESSAGES.FORBIDDEN,
  //         });
  //         return;
  //       }

  //       // 4. Verify the required Scrum role
  //       if (membership.scrumRole !== requiredRole) {
  //         res.status(HTTP_STATUS.FORBIDDEN).json({
  //           message: ERROR_MESSAGES.FORBIDDEN,
  //         });
  //         return;
  //       }

  //       // 5. Permission granted
  //       next();
  //     } catch (error) {
  //       next(error);
  //     }
  //   };
  // };

  authorizeProjectAccess = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        res.status(HTTP_STATUS.UNAUTHORIZED).json({
          message: ERROR_MESSAGES.UNAUTHORIZED,
        });
        return;
      }

      const projectId = req.params.projectId;

      if (!projectId) {
        res.status(HTTP_STATUS.BAD_REQUEST).json({
          message: "Project ID is required.",
        });
        return;
      }

      const membership =
        await this._projectMemberRepository.findMembership(
          projectId as string,
          req.user.userId
        );

      if (
        !membership ||
        membership.status !== ProjectMemberStatus.ACTIVE
      ) {
        res.status(HTTP_STATUS.FORBIDDEN).json({
          message: ERROR_MESSAGES.FORBIDDEN,
        });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };

}