
import mongoose, { Document, Types } from "mongoose";

import { SprintStatus } from "../../../../domain/enums/SprintStatus";

export interface SprintDocument extends Document {
    _id: Types.ObjectId;
    projectId: Types.ObjectId;
    name: string;
    goal: string;
    startDate: Date;
    endDate: Date;
    actualStartDate: Date | null;
    completedAt: Date | null;
    capacity: number;
    status: SprintStatus;
    createdBy: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const sprintSchema = new mongoose.Schema<SprintDocument>(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        goal: {
            type: String,
            required: true,
            trim: true,
        },

        startDate: {
            type: Date,
            required: true,
        },

        endDate: {
            type: Date,
            required: true,
        },

        actualStartDate: {
            type: Date,
            default: null,
        },

        completedAt: {
            type: Date,
            default: null,
        },

        capacity: {
            type: Number,
            required: true,
            min: 1,
        },

        status: {
            type: String,
            enum: Object.values(SprintStatus),
            default: SprintStatus.PLANNED,
            required: true,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Helps retrieve Sprints belonging to a Project in date order.
sprintSchema.index({
    projectId: 1,
    startDate: 1,
});

// Helps find overlapping Sprints within a Project.
sprintSchema.index({
    projectId: 1,
    startDate: 1,
    endDate: 1,
});

export const SprintModel = mongoose.model<SprintDocument>(
    "Sprint",
    sprintSchema
);
