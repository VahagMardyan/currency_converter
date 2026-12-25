import { CBAService } from "./services/CBAService.js";
import { CBA_CONFIG } from "./config/cbaConfig.js";
import { CBAAdapter } from "./adapters/CBAAdapter.js";
import { JsonRateRepository } from "./repositories/JsonRateRepository.js";

const service = new CBAService(CBA_CONFIG);
const adapter = new CBAAdapter();
const repository = new JsonRateRepository(new URL("../public/rates.json", import.meta.url));

try {
    const data = adapter.parse(await service.getExchangeRates());
    await repository.save(data);
    console.log("Saved", Object.keys(data.rates).length, "rates for", data.date);
} catch (error) {
    console.error("Rate update failed. Previous snapshot retained.", error);
    process.exitCode = 1;
}
