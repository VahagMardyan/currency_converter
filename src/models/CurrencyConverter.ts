import type { ExchangeRateData } from "../../scripts/interfaces/ExchangeRateData.js";

export class CurrencyConverter {
    readonly codes: string[];

    constructor(private readonly data: ExchangeRateData) {
        this.codes = Object.keys(data.rates).sort();
    }

    convert(amount: number, from: string, to: string): number {
        const source = this.data.rates[from];
        const target = this.data.rates[to];
        if (!this.codes.includes(from) || !this.codes.includes(to) || !source || !target) {
            throw new RangeError("Unknown currency");
        }
        if (!Number.isFinite(amount) || amount < 0) throw new RangeError("Invalid amount");
        const result = amount * (source / target);
        if (!Number.isFinite(result)) throw new RangeError("Amount too large");
        return result;
    }
}

export function readAmount(input: string): number {
    const normalized = input.trim().replace(",", ".");
    if (!/^(?:\d{1,15}(?:\.\d{0,8})?|\.\d{1,8})$/.test(normalized)) return NaN;
    return Number(normalized);
}

export function formatAmount(value: number): string {
    // Preserve small conversions such as IRR → XAU.
    return value > 0 && value < 0.0001
        ? value.toLocaleString("en-US", { maximumSignificantDigits: 6 })
        : value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 });
}
