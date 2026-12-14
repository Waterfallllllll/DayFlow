import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        "text-caption",
        "text-meta",
        "text-body",
        "text-row-title",
        "text-zone-title",
        "text-page-title",
        "text-greeting",
        "text-data",
        "text-data-emphasis",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
