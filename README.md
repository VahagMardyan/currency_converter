# Currency Converter

[Open Currency Converter](https://vahagmardyan.github.io/currency_converter/)

Convert between currencies using reference rates published by the Central Bank of Armenia. The date above the converter tells you when the bank published the rates. No API key is needed.

## Features

- Enter an amount with a decimal point or comma. The result updates as you type.
- Search by currency code or English name. Press Enter to select the first match.
- Swap currencies while keeping the amount, or reset to USD and AMD.
- Select a popular currency below the converter to see its value in AMD.
- Switch between light and dark themes on desktop or mobile.

GitHub Actions checks for new rates every hour. If an update fails, the site keeps showing the last successfully published rates.

## Local development

Use Node.js 26 and npm. Run these commands in the project root.

```sh
npm ci
npm run update-rates
npm run dev
```

The included snapshot also works offline without the update step. Open the address Vite prints, including the /currency_converter/ path. Reload the page after refreshing rates.

## Data flow

- CBAService fetches the latest published SOAP response.
- CBAAdapter parses XML, validates it with Zod, and divides each quoted rate by its amount. AMD has a unit rate of 1.
- JsonRateRepository replaces public/rates.json only after writing a complete temporary file.
- The browser converts using amount × source rate ÷ target rate. Display rounding never changes the saved rates.

## Verification

- `npm test` runs local tests without contacting the bank.
- `npm run typecheck` checks the browser and Node.js TypeScript projects.
- `npm run build` checks types and produces dist/ with the current snapshot.
- `npm run preview` serves that build locally. Rebuild after updating rates.

Flags use flag-icons under the MIT license. See public/flag-icons-LICENSE.txt.
