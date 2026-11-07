import { inject, injectable } from "tsyringe";
import { Response } from "express";

import { IGetNotificationsUseCase } from "../../../application/interface/notification/IGetNotificationsUseCase";
import { IMarkNotificationAsReadUseCase } from "../../../application/interface/notification/IMarkNotificationAsReadUseCase";
import { IMarkAllNotificationsAsReadUseCase } from "../../../application/interface/notification/IMarkAllNotificationsAsReadUseCase";

import { HTTP_STATUS } from "../../../domain/constants/httpStatus";
import { MESSAGES } from "../../../domain/constants/messages";
import { NOTIFICATION_ERRORS } from "../../../domain/constants/errorMessages";

import { sendSuccess, sendError } from "../../../shared/utils/apiResponse";

import logger from "../../../config/logger";
import { AuthRequest } from "../../middlewares/auth/authMiddleware";

@injectable()
export class NotificationController {
    constructor(
        @inject("IGetNotificationsUseCase")
        private readonly _getNotificationsUseCase: IGetNotificationsUseCase,

        @inject("IMarkNotificationAsReadUseCase")
        private readonly _markNotificationAsReadUseCase: IMarkNotificationAsReadUseCase,

        @inject("IMarkAllNotificationsAsReadUseCase")
        private readonly _markAllNotificationsAsReadUseCase: IMarkAllNotificationsAsReadUseCase
    ) {}

    getNotifications = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const recipientId = req.user!.userId;

            const result = await this._getNotificationsUseCase.execute(recipientId);

            logger.info("Notifications fetched successfully", {
                recipientId,
                unreadCount: result.unreadCount,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.NOTIFICATION.NOTIFICATIONS_FETCHED_SUCCESSFULLY,
                result
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : NOTIFICATION_ERRORS.NOTIFICATIONS_FETCH_FAILED;

            logger.error("Failed to fetch notifications", {
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };

    markNotificationAsRead = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const notificationId = req.params.notificationId as string;
            const recipientId = req.user!.userId;

            const notification =
                await this._markNotificationAsReadUseCase.execute(
                    notificationId,
                    recipientId
                );

            logger.info("Notification marked as read", {
                notificationId,
                recipientId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.NOTIFICATION.NOTIFICATION_MARKED_AS_READ_SUCCESSFULLY,
                notification
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : NOTIFICATION_ERRORS.NOTIFICATION_MARK_READ_FAILED;

            const status =
                message === NOTIFICATION_ERRORS.NOTIFICATION_NOT_FOUND
                    ? HTTP_STATUS.NOT_FOUND
                    : HTTP_STATUS.INTERNAL_SERVER_ERROR;

            if (status === HTTP_STATUS.INTERNAL_SERVER_ERROR) {
                logger.error("Failed to mark notification as read", {
                    error: message,
                });
            }

            sendError(res, status, message);
        }
    };

    markAllNotificationsAsRead = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        try {
            const recipientId = req.user!.userId;

            await this._markAllNotificationsAsReadUseCase.execute(recipientId);

            logger.info("All notifications marked as read", {
                recipientId,
            });

            sendSuccess(
                res,
                HTTP_STATUS.OK,
                MESSAGES.NOTIFICATION.ALL_NOTIFICATIONS_MARKED_AS_READ_SUCCESSFULLY
            );
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : NOTIFICATION_ERRORS.NOTIFICATIONS_MARK_ALL_READ_FAILED;

            logger.error("Failed to mark all notifications as read", {
                error: message,
            });

            sendError(
                res,
                HTTP_STATUS.INTERNAL_SERVER_ERROR,
                message
            );
        }
    };
}