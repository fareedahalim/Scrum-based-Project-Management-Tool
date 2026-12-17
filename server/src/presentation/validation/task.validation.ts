
import { z } from "zod";

import { ProjectPriority } from "../../domain/enums/ProjectPriority";
import { TaskStatus } from "../../domain/enums/TaskStatus";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Please provide a valid ID");

const dueDateSchema = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please provide a valid due date")
    .refine((value) => {
        const [year, month, day] = value.split("-").map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));

        return (
            date.getUTCFullYear() === year &&
            date.getUTCMonth() === month - 1 &&
            date.getUTCDate() === day
        );
    }, "Please provide a valid calendar date")
    .nullable()
    .optional();

export const createTaskSchema = z.object({
    body: z.object({
        storyId: objectIdSchema,

        title: z
            .string()
            .trim()
            .min(3, "Task title must contain at least 3 characters")
            .max(150, "Task title cannot exceed 150 characters"),

        description: z
            .string()
            .trim()
            .min(10, "Description must contain at least 10 characters")
            .max(1000, "Description cannot exceed 1000 characters"),

        priority: z.nativeEnum(ProjectPriority).optional(),

        estimatedHours: z
            .number()
            .min(0, "Estimated hours cannot be negative")
            .max(1000, "Estimated hours cannot exceed 1000")
            .refine(
                (value) => Number.isInteger(value * 2),
                "Estimated hours must be in increments of 0.5"
            )
            .nullable()
            .optional(),

        dueDate: dueDateSchema,
    }),
});


export const assignTaskSchema = z.object({
    body: z.object({
        taskId: objectIdSchema,
        developerId: objectIdSchema,
    }),
});

export const updateTaskSchema = z.object({
    body: z.object({
       title: z
    .string()
    .trim()
    .min(3, "Task title must contain at least 3 characters")
    .max(150, "Task title cannot exceed 150 characters")
    .optional(),

description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(1000, "Description cannot exceed 1000 characters")
    .optional(),
        priority: z.nativeEnum(ProjectPriority).optional(),
        estimatedHours: z
            .number()
            .min(0, "Estimated hours cannot be negative")
            .max(1000, "Estimated hours cannot exceed 1000")
            .refine(
                (value) => Number.isInteger(value * 2),
                "Estimated hours must be in increments of 0.5"
            )
            .nullable()
            .optional(),

        dueDate: dueDateSchema,
    }).refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
            message: "At least one field must be provided for an update",
        }
    ),
    params: z.object({
        projectId: objectIdSchema,
        taskId: objectIdSchema,
    }),
});

export const updateTaskStatusSchema = z.object({
    body: z.object({
        status: z.nativeEnum(TaskStatus),
        feedback: z.string().trim().optional(),
    }),
    params: z.object({
        projectId: objectIdSchema,
        taskId: objectIdSchema,
    }),
});

export const getTasksByStorySchema = z.object({
    params: z.object({
        storyId: objectIdSchema,
    }),
});

// Create Comment
export const createCommentSchema = z.object({
    body: z.object({
        content: z
            .string()
            .trim()
            .min(1, "Comment content is required")
            .max(2000, "Comment cannot exceed 2000 characters"),
    }),
    params: z.object({
        projectId: objectIdSchema,
        taskId: objectIdSchema,
    }),
});

// Get Comments
export const getCommentsSchema = z.object({
    params: z.object({
        projectId: objectIdSchema,
        taskId: objectIdSchema,
    }),
});

// Update Comment
export const updateCommentSchema = z.object({
    body: z.object({
        content: z
            .string()
            .trim()
            .min(1, "Comment content is required")
            .max(2000, "Comment cannot exceed 2000 characters"),
    }),
    params: z.object({
        projectId: objectIdSchema,
        taskId: objectIdSchema,
        commentId: objectIdSchema,
    }),
});

// Delete Comment
export const deleteCommentSchema = z.object({
    params: z.object({
        projectId: objectIdSchema,
        taskId: objectIdSchema,
        commentId: objectIdSchema,
    }),
});

export const getTasksByProjectSchema = z.object({
    params: z.object({
        projectId: objectIdSchema,
    }),

    query: z.object({
        priority: z.nativeEnum(ProjectPriority).optional(),
    }),
});