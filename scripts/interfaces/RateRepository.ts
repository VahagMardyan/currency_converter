import type { ExchangeRateData } from "./ExchangeRateData.js";

export interface RateRepository {
    save(data: ExchangeRateData): Promise<void>;
}
