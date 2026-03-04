import { z } from "zod";

export const TripCreateSchema = z.object({
    tripName: z.string().min(1, "Trip name is required").max(200),
    destination: z.string().min(1, "Destination is required").max(500),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    description: z.string().max(2000).optional().default(""),
    travelers: z.number().int().min(1).max(50).optional().default(1),
    style: z.string().max(100).optional().default(""),
    totalBudget: z.number().min(0).max(1_000_000).optional().default(0),
    sections: z.array(z.object({
        id: z.number().optional(),
        title: z.string().max(200).optional().default(""),
        description: z.string().max(2000).optional().default(""),
        dateFrom: z.string().optional().default(""),
        dateTo: z.string().optional().default(""),
        budget: z.string().optional().default(""),
    })).optional().default([]),
});

export const TripUpdateSchema = TripCreateSchema.partial();

export type TripCreateInput = z.infer<typeof TripCreateSchema>;
export type TripUpdateInput = z.infer<typeof TripUpdateSchema>;
