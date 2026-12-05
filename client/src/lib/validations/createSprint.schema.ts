import { z } from "zod";

export const createSprintSchema = z.object({
    name: z.string()
        .trim()
        .min(3, "Sprint name must be at least 3 characters")
        .max(100, "Sprint name must not exceed 100 characters"),

    goal: z.string()
        .trim()
        .min(10, "Sprint goal must be at least 10 characters")
        .max(500, "Sprint goal must not exceed 500 characters"),

    startDate: z.string()
        .min(1, "Sprint start date is required")
        .refine(
            value => !Number.isNaN(Date.parse(value)),
            "Please enter a valid start date"
        ),

    endDate: z.string()
        .min(1, "Sprint end date is required")
        .refine(
            value => !Number.isNaN(Date.parse(value)),
            "Please enter a valid end date"
        ),

    capacity: z.number()
        .int("Sprint capacity must be a whole number")
        .positive("Sprint capacity must be greater than zero"),
}).refine(
    data => {
        if (
            !data.startDate ||
            !data.endDate ||
            Number.isNaN(Date.parse(data.startDate)) ||
            Number.isNaN(Date.parse(data.endDate))
        ) {
            return true;
        }

        return new Date(data.endDate) > new Date(data.startDate);
    },
    {
        message: "Sprint end date must be after its start date",
        path: ["endDate"],
    }
);

export type CreateSprintFormData = z.infer<
    typeof createSprintSchema
>;