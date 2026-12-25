import { CurrencyConverter, formatAmount, readAmount } from "../models/CurrencyConverter.js";
import { CurrencyView, el, type Side } from "../views/CurrencyView.js";

export class CurrencyController {
    private from: string;
    private to = "AMD";
    private side: Side = "from";
    private readonly initial: string;

    constructor(private readonly model: CurrencyConverter, private readonly view: CurrencyView) {
        this.initial = model.codes.includes("USD") ? "USD" : model.codes.find(code => code !== "AMD")!;
        this.from = this.initial;
    }

    start(): void {
        const { amount, search, dialog } = this.view;
        amount.oninput = () => this.calculate();
        amount.onkeydown = event => {
            if (event.key === "Enter") this.calculate(true);
            if (event.key === "Escape") {
                amount.value = "";
                this.calculate();
            }
        };
        el("convert").onclick = () => this.calculate(true);
        el("swap").onclick = () => this.select(this.to, this.from);
        el("reset").onclick = () => {
            amount.value = "";
            this.select(this.initial, "AMD");
            amount.focus();
        };
        for (const side of ["from", "to"] as const) {
            el(side).onclick = () => {
                this.side = side;
                search.value = "";
                this.view.list(this.model.codes, this[side]);
                dialog.showModal();
                search.focus();
            };
        }
        search.oninput = () => this.view.list(this.model.codes, this[this.side]);
        search.onkeydown = event => {
            if (event.key === "Enter" && !event.isComposing) {
                event.preventDefault();
                el("options").querySelector("button")?.click();
            }
        };
        el("close").onclick = () => dialog.close();
        el("options").onclick = event => {
            const code = this.clickedCode(event);
            if (!code) return;
            this[this.side] = code;
            dialog.close();
            this.select(this.from, this.to);
        };
        el("favorites").onclick = event => {
            const code = this.clickedCode(event);
            if (code) {
                this.select(code, "AMD");
                amount.focus();
            }
        };
        this.select(this.from, this.to);
    }

    private clickedCode(event: MouseEvent): string | undefined {
        return event.target instanceof Element ? event.target.closest("button")?.dataset.code : undefined;
    }

    private select(from: string, to: string): void {
        this.from = from;
        this.to = to;
        this.view.setCurrency("from", from);
        this.view.setCurrency("to", to);
        el("unit").textContent = "1 " + from + " = " + formatAmount(this.model.convert(1, from, to)) + " " + to;
        this.calculate();
    }

    private calculate(submit = false): void {
        const raw = this.view.amount.value;
        const amount = readAmount(raw);
        const valid = Number.isFinite(amount);
        const result = valid ? this.model.convert(amount, this.from, this.to) : null;
        this.view.showResult(result, this.to, !valid && (submit || raw.length > 0));
        if (submit) {
            this.view.amount.focus();
            if (valid) this.view.amount.select();
        }
    }
}
