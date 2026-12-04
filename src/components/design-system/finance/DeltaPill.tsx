import { Icon } from "../ui/Icon";
import { Swap } from "../ui/Swap";

/** Up is solid, down is outlined: the direction reads without relying on red and green. */
export function DeltaPill({ value, up }: { value: string; up: boolean }) {
  return (
    <span
      className="ds-cap inline-flex w-max items-center rounded-(--ds-r-pill) px-2 py-[3px] transition-[background-color,color,box-shadow] duration-(--ds-t)"
      style={up
        ? { background: "var(--ds-solid)", color: "var(--ds-on-solid)" }
        : { background: "var(--ds-gray-3)", boxShadow: "inset 0 0 0 1px var(--ds-gray-6)" }}
    >
      <Swap id={value} y={5} className="gap-1"><Icon name={up ? "trend-up" : "trend-down"} size={14} />{value}</Swap>
    </span>
  );
}
