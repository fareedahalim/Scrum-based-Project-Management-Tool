
import { ICommentEntity } from "../../domain/entities/Task/ICommentEntity";
import { CommentDocument } from "../database/models/Task/CommentModel";

export class CommentMapper {
    static toEntity(doc: CommentDocument): ICommentEntity {
        return {
            _id: doc._id.toString(),
            taskId: doc.taskId.toString(),
            userId: doc.userId.toString(),
            content: doc.content,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }
}
