
import { inject, injectable } from "tsyringe";

import { IActivateUserUseCase } from "../../interface/user/IActivateUserUseCase";
import { IUserRepository } from "../../../domain/interfaces/repositories/User/IUserRepository";
import { IUserEntity } from "../../../domain/entities/User/IUserEntity";
import { USER_ERRORS } from "../../../domain/constants/errorMessages";
import { AppError } from "../../../shared/errors/AppError";

@injectable()
export class ActivateUserUseCase implements IActivateUserUseCase {
    constructor(
        @inject("IUserRepository")
        private _userRepo: IUserRepository,
    ) {}

    async execute(userId: string): Promise<IUserEntity> {
        const user = await this._userRepo.findById(userId);

        if (!user) {
            throw new AppError(USER_ERRORS.USER_NOT_FOUND, 404);
        }

        if (user.role === "ADMIN") {
            throw new AppError(
                USER_ERRORS.ADMIN_ACCOUNT_CANNOT_ACTIVATED,
                403
            );
        }

        const updatedUser = await this._userRepo.updateStatus(
            userId,
            true
        );

        if (!updatedUser) {
            throw new AppError(USER_ERRORS.USER_UPDATE_FAILED, 500);
        }

        return updatedUser;
    }
}
