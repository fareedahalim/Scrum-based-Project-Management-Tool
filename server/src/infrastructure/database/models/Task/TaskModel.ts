
import mongoose, { Document, Types } from "mongoose";

import { ProjectPriority } from "../../../../domain/enums/ProjectPriority";
import { TaskStatus } from "../../../../domain/enums/TaskStatus";

export interface TaskDocument extends Document {
    _id: Types.ObjectId;
    storyId: Types.ObjectId;
    title: string;
    description: string;
    assignedTo: Types.ObjectId | null;
    status: TaskStatus;
    reviewFeedback: string | null;
    priority: ProjectPriority;
    estimatedHours: number | null;
    dueDate: Date | null;
    createdBy: Types.ObjectId;
    updatedBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const taskSchema = new mongoose.Schema<TaskDocument>(
    {
        storyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Story",
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        status: {
            type: String,
            enum: Object.values(TaskStatus),
            default: TaskStatus.TODO,
            required: true,
        },
        reviewFeedback: {
            type: String,
            default: null,
            trim: true,
        },
        priority: {
            type: String,
            enum: Object.values(ProjectPriority),
            default: ProjectPriority.MEDIUM,
            required: true,
        },
        estimatedHours: {
            type: Number,
            min: 0,
            default: null,
        },
        dueDate: {
            type: Date,
            default: null,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Helps retrieve Tasks belonging to a Story.
taskSchema.index({ storyId: 1, status: 1 });

// Helps retrieve a Developer's Tasks by assignment and status.
taskSchema.index({ assignedTo: 1, status: 1 });

export const TaskModel = mongoose.model<TaskDocument>(
    "Task",
    taskSchema
);
