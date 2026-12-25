# Dram · Currency converter

A TypeScript and Vite app using the Central Bank of Armenia's published reference rates. The interface reads a dated local snapshot. No API key is needed.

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

Enter an ungrouped amount using a decimal point or comma. Search by currency code or English name. Enter selects the first match. Escape closes the picker or clears the amount when focused.

## Verification

- `npm test` runs local tests without contacting the bank.
- `npm run typecheck` checks the browser and Node.js TypeScript projects.
- `npm run build` checks types and produces dist/ with the current snapshot.
- `npm run preview` serves that build locally. Rebuild after updating rates.

Flags use flag-icons under the MIT license. See public/flag-icons-LICENSE.txt.
