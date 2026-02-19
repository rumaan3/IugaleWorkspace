import { useEffect, useState } from "react";

export type CurrencyCode = "USD" | "EUR" | "INR" | "GBP";

export interface CurrencyOption {
  code: CurrencyCode;
  label: string;
  symbol: string;
}

export const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: "USD", label: "USD ($)", symbol: "$" },
  { code: "EUR", label: "EUR (€)", symbol: "€" },
  { code: "INR", label: "INR (₹)", symbol: "₹" },
  { code: "GBP", label: "GBP (£)", symbol: "£" },
];

const CURRENCY_STORAGE_KEY = "iugale-preferred-currency";
const CURRENCY_CHANGE_EVENT = "iugale:currency-change";

function isCurrencyCode(value: string): value is CurrencyCode {
  return CURRENCY_OPTIONS.some((option) => option.code === value);
}

export function getPreferredCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "USD";
  const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
  if (stored && isCurrencyCode(stored)) return stored;
  return "USD";
}

export function setPreferredCurrency(next: CurrencyCode): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CURRENCY_STORAGE_KEY, next);
  window.dispatchEvent(new CustomEvent<CurrencyCode>(CURRENCY_CHANGE_EVENT, { detail: next }));
}

export function getCurrencySymbol(currency: CurrencyCode = getPreferredCurrency()): string {
  return CURRENCY_OPTIONS.find((option) => option.code === currency)?.symbol || "$";
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = getPreferredCurrency(),
): string {
  const normalizedAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(normalizedAmount);
}

export function usePreferredCurrency(): {
  currency: CurrencyCode;
  setCurrency: (next: CurrencyCode) => void;
  symbol: string;
} {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => getPreferredCurrency());

  useEffect(() => {
    const handleStorage = () => setCurrencyState(getPreferredCurrency());
    const handleCustom = (event: Event) => {
      const detail = (event as CustomEvent<CurrencyCode>).detail;
      if (detail && isCurrencyCode(detail)) {
        setCurrencyState(detail);
      } else {
        setCurrencyState(getPreferredCurrency());
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(CURRENCY_CHANGE_EVENT, handleCustom);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(CURRENCY_CHANGE_EVENT, handleCustom);
    };
  }, []);

  return {
    currency,
    setCurrency: (next: CurrencyCode) => setPreferredCurrency(next),
    symbol: getCurrencySymbol(currency),
  };
}
