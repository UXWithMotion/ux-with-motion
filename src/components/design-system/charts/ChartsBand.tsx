import type { Day } from "@/lib/design-system/format";
import { Band } from "../ui/Bits";
import { Reveal } from "../ui/Reveal";
import { Allocation } from "./Allocation";
import { BarChart } from "./BarChart";
import { DonutChart } from "./DonutChart";
import { Heatmap } from "./Heatmap";
import { LineChart } from "./LineChart";

export function ChartsBand({ today }: { today: Day }) {
  return (
    <Band id="ds-charts" title="Charts" intro="Line, bar, donut, allocation and heatmap, told apart by weight and dash.">
      <div className="grid items-start gap-[18px] lg:grid-cols-[minmax(0,758fr)_minmax(0,420fr)]">
        <Reveal><LineChart /></Reveal>
        <Reveal delay={70}><DonutChart /></Reveal>
      </div>
      <div className="grid items-start gap-[18px] md:grid-cols-[minmax(0,610fr)_minmax(0,568fr)]">
        <Reveal><BarChart /></Reveal>
        <div className="flex min-w-0 flex-col gap-[18px]">
          <Reveal delay={70}><Allocation /></Reveal>
          <Reveal delay={140}><Heatmap today={today} /></Reveal>
        </div>
      </div>
    </Band>
  );
}
