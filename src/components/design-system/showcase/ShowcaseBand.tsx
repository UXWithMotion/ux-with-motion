import { Reveal } from "../ui/Reveal";
import { CountrySelect, IconActions, PlanRadios, ProfileCard, UpgradeAlert } from "./Basics";
import { Avatars, Checklist, InfoTabs, Questions, SavedToast } from "./Content";
import { PagesDemo, RangeControls } from "./Controls";
import { LayerTree } from "./LayerTree";
import { SearchForm } from "./SearchForm";
import { SignUpCard } from "./SignUpCard";
import { Toolbar } from "./Toolbar";

const BADGE = "ds-label rounded-(--ds-r-pill) px-2.5 py-1";

export function ShowcaseBand() {
  return (
    <section aria-labelledby="ds-showcase" className="grid gap-8 pt-3 md:grid-cols-2 md:gap-9 xl:grid-cols-[356fr_412fr_356fr]">
      <h2 id="ds-showcase" className="sr-only scroll-mt-44">Components</h2>
      <Reveal className="flex min-w-0 flex-col gap-8">
        <SearchForm />
        <CountrySelect />
        <UpgradeAlert />
        <LayerTree />
        <PlanRadios />
        <div className="flex flex-wrap gap-2">
          <span className={`${BADGE} bg-(--ds-soft) text-(--ds-on-soft)`}>Fully-featured</span>
          <span className={`${BADGE} border border-(--ds-gray-6)`}>Built with care</span>
          <span className={`${BADGE} border border-(--ds-gray-6)`}>Open source</span>
          <span className={`${BADGE} bg-(--ds-solid) text-(--ds-on-solid)`}>Motion ready</span>
        </div>
        <IconActions />
        <div className="flex flex-col gap-3">
          <ProfileCard name="Aarav Mehta" email="aarav@uxwithmotion.com" initials="AM" />
          <ProfileCard name="Lena Hoffmann" email="lena@uxwithmotion.com" initials="LH" />
        </div>
      </Reveal>

      <Reveal delay={60} className="flex min-w-0 flex-col gap-8">
        <Toolbar />
        <SignUpCard />
        <RangeControls />
        <PagesDemo />
      </Reveal>

      <Reveal delay={120} className="flex min-w-0 flex-col gap-8 md:max-xl:col-span-2">
        <InfoTabs />
        <Avatars />
        <hr className="border-(--ds-gray-5)" />
        <div className="flex flex-col gap-4">
          <blockquote className="ds-body border-l-2 border-(--ds-gray-8) pl-3.5">
            UX With Motion collects interactive components that feel alive. Every button, field and card ships with its states and motion built in.
          </blockquote>
          <blockquote className="ds-body border-l-2 border-(--ds-gray-6) pl-3.5 text-(--ds-gray-11)">
            The same paragraph in low contrast, for supporting copy and captions that sit under a heading.
          </blockquote>
        </div>
        <Checklist />
        <Questions />
        <SavedToast />
      </Reveal>
    </section>
  );
}
