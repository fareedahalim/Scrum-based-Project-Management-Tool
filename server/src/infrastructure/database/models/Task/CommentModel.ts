
import mongoose, { Document, Types } from "mongoose";

export interface CommentDocument extends Document {
    _id: Types.ObjectId;
    taskId: Types.ObjectId;
    userId: Types.ObjectId;
    content: string;
    createdAt: Date;
    updatedAt: Date;
}

const commentSchema = new mongoose.Schema<CommentDocument>(
    {
        taskId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Task",
            required: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        content: {
            type: String,
            required: true,
            trim: true,
            minlength: 1,
            maxlength: 2000,
        },
    },
    {
        timestamps: true,
    }
);

// Helps retrieve comments belonging to a Task in chronological order.
commentSchema.index({ taskId: 1, createdAt: 1 });

export const CommentModel = mongoose.model<CommentDocument>(
    "Comment",
    commentSchema
);
