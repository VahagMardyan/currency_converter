import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { CBAAdapter } from "../scripts/adapters/CBAAdapter.js";
import { JsonRateRepository } from "../scripts/repositories/JsonRateRepository.js";
import { CurrencyConverter, readAmount, formatAmount } from "../src/models/CurrencyConverter.js";

const xml = `<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
<soap:Body><ExchangeRatesLatestResponse><ExchangeRatesLatestResult>
<CurrentDate>2026-12-24T00:00:00</CurrentDate><Rates>
<ExchangeRate><ISO>JPY</ISO><Amount>10</Amount><Rate>22.056</Rate><Difference>0</Difference></ExchangeRate>
</Rates></ExchangeRatesLatestResult></ExchangeRatesLatestResponse></soap:Body></soap:Envelope>`;
const adapter = new CBAAdapter();
const data = {date: "2026-12-24", base: "AMD", rates: {AMD: 1, JPY: 2.2056}};
const model = new CurrencyConverter({...data, rates: {...data.rates, USD: 357.19}});

test("SOAP snapshot normalizes a single quote per unit", () => {
    assert.deepEqual(adapter.parse(xml), data);
});
test("invalid snapshots cannot reach the repository", () => {
    for (const bad of [xml.slice(0, -20), xml.replace(">10<", ">0<"), xml.replace("JPY", "AMD"),
        xml.replace("22.056", "NaN"), xml.replace("2026-12-24", "2026-02-30")]) {
        assert.throws(() => adapter.parse(bad));
    }
});
test("conversion works in both directions and across non-base currencies", () => {
    assert.equal(model.convert(100, "USD", "AMD"), 35719);
    assert.ok(Math.abs(model.convert(35719, "AMD", "USD") - 100) < 1e-9);
    assert.ok(Math.abs(model.convert(2.2056, "USD", "JPY") - 357.19) < 1e-9);
    assert.equal(model.convert(0, "USD", "JPY"), 0);
    assert.equal(model.convert(7, "JPY", "JPY"), 7);
});
test("rejects unsupported codes and invalid amounts", () => {
    assert.throws(() => model.convert(1, "BTC", "AMD"));
    for (const bad of [-1, Infinity, NaN]) assert.throws(() => model.convert(bad, "AMD", "JPY"));
});
test("decimal comma and small rates retain precision", () => {
    assert.equal(readAmount("1,25"), 1.25);
    assert.equal(readAmount(".5"), 0.5);
    for (const bad of ["", "1e5", "-2", "1,2.3"]) assert.ok(Number.isNaN(readAmount(bad)));
    assert.equal(formatAmount(0.000000001), "0.000000001");
});
test("repository replaces a previous snapshot", async () => {
    const dir = await mkdtemp(join(tmpdir(), "dram-"));
    try {
        const dest = pathToFileURL(join(dir, "rates.json"));
        const repository = new JsonRateRepository(dest);
        await repository.save({...data, date:"2026-12-23"});
        await repository.save(data);
        assert.deepEqual(JSON.parse(await readFile(dest, "utf8")), data);
    } finally {
        await rm(join(dir, "rates.json"), {force: true});
        await rmdir(dir);
    }
});
