import { formatAmount } from "../models/CurrencyConverter.js";

const flags = import.meta.glob<string>(
    "/node_modules/flag-icons/flags/4x3/{am,us,gb,au,eu,ir,pl,ca,in,no,jp,se,ch,cz,cn,sg,br,ae,kg,kz,ru,ua,uz,by,tj,ge,hk,nz}.svg",
    { eager: true, query: "?url", import: "default" }
);
const names = new Intl.DisplayNames("en", { type: "currency" });
const special: Record<string, string> = {
    XDR: "Special Drawing Rights", XAU: "Gold", XAG: "Silver"
};

export function el<T extends HTMLElement = HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) throw new Error("Missing #" + id);
    return element as T;
}

function name(code: string): string {
    return special[code] ?? names.of(code) ?? code;
}

function badge(code: string): HTMLSpanElement {
    const badge = document.createElement("span");
    badge.className = "badge";
    const flag = document.createElement("img");
    const country = code.slice(0, 2).toLowerCase();
    flag.src = flags["/node_modules/flag-icons/flags/4x3/" + country + ".svg"]
        ?? import.meta.env.BASE_URL + "logo/global_flag.png";
    flag.alt = "";
    badge.append(flag, code);
    return badge;
}

export type Side = "from" | "to";

export class CurrencyView {
    readonly amount = el<HTMLInputElement>("amount");
    readonly search = el<HTMLInputElement>("search");
    readonly dialog = document.querySelector("dialog")!;
    private readonly result = el<HTMLInputElement>("result");

    setCurrency(side: Side, code: string): void {
        const button = el(side);
        button.replaceChildren(badge(code));
        button.setAttribute("aria-label", "Change " + side + " currency, " + code);
        el(side + "Name").textContent = name(code);
    }

    showResult(value: number | null, target: string, invalid: boolean): void {
        this.result.value = value === null ? "" : formatAmount(value);
        this.result.title = this.result.value;
        this.result.classList.toggle("compact", this.result.value.length > 11);
        this.amount.classList.toggle("compact", this.amount.value.length > 11);
        this.amount.setAttribute("aria-invalid", String(invalid));
        el("error").textContent = invalid ? "Enter a non-negative amount with up to 15 digits and 8 decimal places." : "";
        el("announcement").textContent = this.result.value ? this.result.value + " " + target : "";
    }

    list(codes: string[], current: string): void {
        const term = this.search.value.trim().toLowerCase();
        const container = el("options");
        container.replaceChildren();
        for (const code of codes) {
            if (!(code + " " + name(code)).toLowerCase().includes(term)) continue;
            const option = document.createElement("button");
            option.dataset.code = code;
            option.setAttribute("aria-pressed", String(current === code));
            option.append(badge(code), name(code));
            container.append(option);
        }
        if (!container.childElementCount) container.textContent = "No currencies found.";
        container.scrollTop = 0;
    }

    references(rates: Record<string, number>): void {
        const container = el("favorites");
        container.replaceChildren();
        for (const code of ["USD", "EUR", "RUB", "GBP", "GEL", "CNY"]) {
            const rate = rates[code];
            if (!rate) continue;
            const button = document.createElement("button");
            button.dataset.code = code;
            const price = document.createElement("strong");
            price.textContent = formatAmount(rate) + " ֏";
            button.append(badge(code), price);
            container.append(button);
        }
        el("reference").hidden = !container.childElementCount;
    }
}
