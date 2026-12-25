import { writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import type { ExchangeRateData } from "../interfaces/ExchangeRateData.js";
import type { RateRepository } from "../interfaces/RateRepository.js";

export class JsonRateRepository implements RateRepository {
    constructor(private readonly destination: URL) {}

    async save(data: ExchangeRateData): Promise<void> {
        const path = fileURLToPath(this.destination);
        // Replace the previous snapshot only after the new file is complete.
        const temp = path + "." + randomUUID() + ".tmp";
        try {
            await writeFile(temp, JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
            await rename(temp, path);
        } finally {
            await rm(temp, { force: true });
        }
    }
}
