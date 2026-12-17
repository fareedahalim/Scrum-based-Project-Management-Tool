import { z } from "zod";

const objectIdSchema = (message: string) =>
    z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        message
    );

export const createSprintSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Sprint name is required"),
        goal: z.string()
            .trim()
            .min(1, "Sprint goal is required"),
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
        capacity: z.number()
            .int("Sprint capacity must be a whole number")
            .positive("Sprint capacity must be greater than zero"),
    }),
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
    }),
});

export const getSprintsByProjectSchema = z.object({
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
    }),
});

export const getSprintByIdSchema = z.object({
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
        sprintId: objectIdSchema(
            "Please provide a valid Sprint ID"
        ),
    }),
});

export const getSprintBacklogSchema = z.object({
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
        sprintId: objectIdSchema(
            "Please provide a valid Sprint ID"
        ),
    }),
});

export const getAvailableStoriesForSprintSchema = z.object({
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
    }),
});

export const addStoryToSprintSchema = z.object({
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
        sprintId: objectIdSchema(
            "Please provide a valid Sprint ID"
        ),
        storyId: objectIdSchema(
            "Please provide a valid Story ID"
        ),
    }),
});

export const removeStoryFromSprintSchema = z.object({
    params: z.object({
        projectId: objectIdSchema(
            "Please provide a valid project ID"
        ),
        sprintId: objectIdSchema(
            "Please provide a valid Sprint ID"
        ),
        storyId: objectIdSchema(
            "Please provide a valid Story ID"
        ),
    }),
});

export const startSprintSchema = z.object({
    params: z.object({
        projectId: objectIdSchema("Invalid project ID"),
        sprintId: objectIdSchema("Invalid sprint ID"),
    }),
});

export const completeSprintSchema = z.object({
    params: z.object({
        projectId: objectIdSchema("Invalid project ID"),
        sprintId: objectIdSchema("Invalid sprint ID"),
    }),
});


export const getSprintReportSchema = z.object({
    params: z.object({
        projectId: z.string().min(1, "Project ID is required."),
        sprintId: z.string().min(1, "Sprint ID is required."),
    }),
});