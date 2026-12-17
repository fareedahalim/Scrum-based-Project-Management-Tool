import { z } from "zod";

export const organizationSetupSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Organization name must be at least 2 characters")
      .max(100, "Organization name cannot exceed 100 characters"),

    logo: z
      .string()
      .trim()
      .url("Please provide a valid logo URL")
      .optional()
      .or(z.literal("")),

    description: z
      .string()
      .trim()
      .max(500, "Description cannot exceed 500 characters")
      .optional(),

    website: z
      .string()
      .trim()
      .url("Please provide a valid website URL")
      .optional()
      .or(z.literal("")),
  }),
});