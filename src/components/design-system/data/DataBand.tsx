import { Band } from "../ui/Bits";
import { Reveal } from "../ui/Reveal";
import { InvoiceTable } from "./InvoiceTable";
import { Inbox, SavedPanel } from "./SidePanels";
import { CookieBanner, LoadingStates, OrderTimeline } from "./States";
import { Stepper } from "./Stepper";

export function DataBand() {
  return (
    <Band id="ds-data" title="Data and states" intro="Tables, progress, notifications, empty and loading states, history and banners.">
      <Reveal><Stepper /></Reveal>
      <div className="grid items-start gap-[18px] xl:grid-cols-[minmax(0,1fr)_396px]">
        <Reveal className="min-w-0"><InvoiceTable /></Reveal>
        <Reveal delay={70} className="grid items-start gap-[18px] md:max-xl:grid-cols-2">
          <Inbox />
          <SavedPanel />
        </Reveal>
      </div>
      <Reveal className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-[18px] xl:grid-cols-[minmax(0,441fr)_minmax(0,479fr)_minmax(0,240fr)]">
        <OrderTimeline />
        <LoadingStates />
      </Reveal>
      <Reveal><CookieBanner /></Reveal>
    </Band>
  );
}
