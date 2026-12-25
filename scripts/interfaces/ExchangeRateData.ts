export interface ExchangeRateData {
    readonly date: string;
    readonly base: string;
    readonly rates: Record<string, number>;
}