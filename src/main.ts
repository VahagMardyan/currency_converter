import "./style.css";
import { CurrencyController } from "./controllers/CurrencyController.js";
import { CurrencyConverter } from "./models/CurrencyConverter.js";
import { RateService } from "./services/RateService.js";
import { CurrencyView, el } from "./views/CurrencyView.js";

const theme = el("theme");
function setDark(dark: boolean): void {
    document.documentElement.classList.toggle("dark", dark);
    theme.setAttribute("aria-pressed", String(dark));
}
setDark(matchMedia("(prefers-color-scheme: dark)").matches);
theme.onclick = () => setDark(!document.documentElement.classList.contains("dark"));

async function start(): Promise<void> {
    el("retry").hidden = true;
    el("status").textContent = "Loading exchange rates…";
    try {
        const data = await new RateService().load();
        const view = new CurrencyView();
        const date = el<HTMLTimeElement>("date");
        date.dateTime = data.date;
        date.textContent = new Date(data.date).toLocaleDateString("en-GB", {
            dateStyle: "medium", timeZone: "UTC"
        });
        view.references(data.rates);
        new CurrencyController(new CurrencyConverter(data), view).start();
        el("status").hidden = true;
        el("converter").hidden = false;
    } catch (error) {
        console.error(error);
        el("status").textContent = "Could not load exchange rates. Check your connection and try again.";
        el("retry").hidden = false;
    }
}
el("retry").onclick = start;
void start();
