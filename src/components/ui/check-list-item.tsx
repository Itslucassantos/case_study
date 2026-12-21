import type { ReactNode } from "react";
import { Icon } from "./icon";
import { checkCircleIcon } from "./icons";

export function CheckListItem({ children }: { children: ReactNode }) {
  return (
    <li className="border-line flex items-center justify-between gap-4 border-b pb-2">
      <span className="text-muted text-sm">{children}</span>
      <Icon icon={checkCircleIcon} className="text-muted shrink-0 text-lg" />
    </li>
  );
}
