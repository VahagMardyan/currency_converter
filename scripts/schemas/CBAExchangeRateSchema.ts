import { z } from "zod";

export const CBAExchangeRateSchema = z.object({
    ISO: z.string().regex(/^[A-Z]{3}$/),
    Amount: z.coerce.number().positive(),
    Rate: z.coerce.number().positive(),
    Difference: z.string()
});

export type CBAExchangeRate = z.infer<typeof CBAExchangeRateSchema>;
