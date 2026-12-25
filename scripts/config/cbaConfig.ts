import type { ApiConfig } from '../interfaces/ApiConfig.js';

export const CBA_CONFIG: ApiConfig = {
    url: "https://api.cba.am/exchangerates.asmx",
    action: "http://www.cba.am/ExchangeRatesLatest",
    contentType: "text/xml; charset=utf-8"
};
