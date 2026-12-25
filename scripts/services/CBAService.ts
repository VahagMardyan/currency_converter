import type { ApiConfig } from '../interfaces/ApiConfig.js';
import type { ExchangeRateService } from '../interfaces/ExchangeRateService.js';

export class CBAService implements ExchangeRateService {
    public constructor(private readonly config: ApiConfig) {}
    private buildRequestBody(): string {
        return `<?xml version="1.0" encoding="utf-8"?>
                <soap:Envelope
                    xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
                    <soap:Body>
                        <ExchangeRatesLatest xmlns="http://www.cba.am/" />
                    </soap:Body>
                </soap:Envelope>`;
    }
    public async getExchangeRates(): Promise<string> {
        const response = await fetch(this.config.url, {
            method: "POST",
            signal: AbortSignal.timeout(20000),
            headers: {
                'Content-Type': this.config.contentType,
                "SOAPAction": this.config.action
            },
            body: this.buildRequestBody()
        });
        if(!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        return response.text();
    }
}

