export interface CurrencyTheme {
  bar: string;
  hover: string;
  legend: string;
  text: string;
  bg: string;
}

const CURRENCY_THEME: Record<string, CurrencyTheme> = {
  USD: {
    bar: "bg-primary/70",
    hover: "hover:bg-primary",
    legend: "bg-primary",
    text: "text-primary",
    bg: "bg-primary/10",
  },
  EUR: {
    bar: "bg-semantic-up/70",
    hover: "hover:bg-semantic-up",
    legend: "bg-semantic-up",
    text: "text-semantic-up",
    bg: "bg-semantic-up/10",
  },
  MDL: {
    bar: "bg-[#f4b000]/70",
    hover: "hover:bg-[#f4b000]",
    legend: "bg-[#f4b000]",
    text: "text-[#f4b000]",
    bg: "bg-[#f4b000]/10",
  },
  CHF: {
    bar: "bg-purple-500/70",
    hover: "hover:bg-purple-500",
    legend: "bg-purple-500",
    text: "text-purple-600",
    bg: "bg-purple-500/10",
  },
};

const DEFAULT_THEME: CurrencyTheme = {
  bar: "bg-outline/70",
  hover: "hover:bg-outline",
  legend: "bg-outline",
  text: "text-outline",
  bg: "bg-outline/10",
};

export function getCurrencyTheme(currency: string): CurrencyTheme {
  return CURRENCY_THEME[currency] || DEFAULT_THEME;
}
