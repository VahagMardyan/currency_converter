import type { ExchangeRateData } from "../../scripts/interfaces/ExchangeRateData.js";

export function validateSnapshot(data: unknown): ExchangeRateData {
    if (typeof data === "object" && data !== null &&
        "base" in data && data.base === "AMD" &&
        "date" in data && typeof data.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(data.date) && Number.isFinite(Date.parse(data.date)) &&
        "rates" in data && data.rates && typeof data.rates === "object" &&
        "AMD" in data.rates && data.rates.AMD === 1 &&
        Object.keys(data.rates).length > 1 &&
        Object.entries(data.rates).every(([code, rate]) =>
            /^[A-Z]{3}$/.test(code) && typeof rate === "number" && Number.isFinite(rate) && rate > 0)
    ) return data as ExchangeRateData;
    throw new Error("Invalid exchange rates");
}

export class RateService {
    async load(): Promise<ExchangeRateData> {
        const response = await fetch(import.meta.env.BASE_URL + "rates.json", { cache: "no-cache" });
        if (!response.ok) throw new Error("Rates unavailable");
        return validateSnapshot(await response.json());
    }
}
