
import { inject, injectable } from "tsyringe";

import { IGetTasksByStoryUseCase } from "../../interface/task/IGetTasksByStoryUseCase";

import { ITaskRepository } from "../../../domain/interfaces/repositories/Task/ITaskRepository";
import { IStoryRepository } from "../../../domain/interfaces/repositories/Story/IStoryRepository";

import { ITaskEntity } from "../../../domain/entities/Task/ITaskEntity";
import { AppError } from "../../../shared/errors/AppError";
import { TASK_ERRORS } from "../../../domain/constants/errorMessages";

@injectable()
export class GetTasksByStoryUseCase
    implements IGetTasksByStoryUseCase {

    constructor(
        @inject("ITaskRepository")
        private _taskRepository: ITaskRepository,

        @inject("IStoryRepository")
        private _storyRepository: IStoryRepository,
    ) { }

    async execute(storyId: string): Promise<ITaskEntity[]> {

        // Check whether the Story exists.
        const story = await this._storyRepository.findById(storyId);
        if (!story) {
            throw new AppError(TASK_ERRORS.STORY_NOT_FOUND, 404);
        }

        // Fetch all Tasks belonging to this Story.
        return await this._taskRepository.getTasksByStory(storyId);
    }
}
