import { z } from 'zod';
import { CBAExchangeRateSchema } from './CBAExchangeRateSchema.js';

export const CBAResponseSchema = z.object({
    Envelope: z.object({
        Body: z.object({
            ExchangeRatesLatestResponse: z.object({
                ExchangeRatesLatestResult: z.object({
                    CurrentDate: z.iso.datetime({ local: true, offset: true }),
                    Rates: z.object({
                        ExchangeRate: z.array(CBAExchangeRateSchema).min(1)
                    })
                })
            })
        })
    })
});

export type CBAResponse = z.infer<typeof CBAResponseSchema>;
