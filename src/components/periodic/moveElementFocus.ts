import type { KeyboardEvent } from "react";
import type { AtlasElement } from "@/lib/periodic/catalogue";

const directions: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Both atlas views use physical table coordinates, including the two detached rows. */
export function moveElementFocus(event: KeyboardEvent<HTMLButtonElement>, element: AtlasElement) {
  const direction = directions[event.key];
  const grid = event.currentTarget.parentElement;
  if (!direction || !grid) return;
  event.preventDefault();
  let { column, row } = element;
  while (column >= 1 && column <= 18 && row >= 1 && row <= 9) {
    column += direction[0];
    row += direction[1];
    const next = grid.querySelector<HTMLButtonElement>(`[data-slot="${column}-${row}"]`);
    if (next) {
      next.focus();
      return;
    }
  }
}
