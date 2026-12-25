import { XMLParser } from "fast-xml-parser";
import {
    CBAResponseSchema,
    type CBAResponse
} from "../schemas/CBAResponseSchema.js";
import type { ExchangeRateData } from "../interfaces/ExchangeRateData.js";

export class CBAAdapter {
    private readonly parser: XMLParser;

    public constructor() {
        this.parser = new XMLParser({
            removeNSPrefix: true,
            parseTagValue: false,
            ignoreDeclaration: true,
            isArray: (tagName) => tagName === "ExchangeRate"
        });
    }

    public parse(xml: string): ExchangeRateData {
        const response = this.parseXML(xml);

        const result = response.Envelope
            .Body
            .ExchangeRatesLatestResponse
            .ExchangeRatesLatestResult;

        const { CurrentDate, Rates } = result;

        const rates: Record<string, number> = {
            AMD: 1
        };

        for (const { ISO, Amount, Rate } of Rates.ExchangeRate) {
            const unit = Rate / Amount;
            if (Object.hasOwn(rates, ISO) || !Number.isFinite(unit) || unit <= 0) {
                throw new Error("Duplicate or invalid exchange rate for " + ISO);
            }
            rates[ISO] = unit;
        }
        return {
            date: CurrentDate.slice(0, 10),
            base: "AMD",
            rates
        }
    }

    private parseXML(xml: string): CBAResponse {
        const rawData: unknown = this.parser.parse(xml, true);
        return CBAResponseSchema.parse(rawData);
    }
}
