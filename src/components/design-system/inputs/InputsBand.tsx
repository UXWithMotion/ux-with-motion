import type { Day } from "@/lib/design-system/format";
import { Band } from "../ui/Bits";
import { Reveal } from "../ui/Reveal";
import { Autocomplete } from "./Autocomplete";
import { CurrencyDemo } from "./CurrencyDemo";
import { FileUpload } from "./FileUpload";
import { OtpField } from "./OtpField";
import { PhoneField } from "./PhoneField";
import { GuestStepper, PasswordStrength, StarRating, TagField } from "./SmallFields";
import { StayCalendar } from "./StayCalendar";

const COLUMN = "flex min-w-0 flex-col gap-7";

export function InputsBand({ today }: { today: Day }) {
  return (
    <Band id="ds-inputs" title="Inputs" intro="Every field a website asks for: codes, phones, dates, files, tags, passwords and money.">
      <div className="grid gap-7 md:grid-cols-2 md:gap-9 xl:grid-cols-3">
        <Reveal className={COLUMN}>
          <OtpField />
          <PhoneField />
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <GuestStepper />
            <StarRating />
          </div>
          <TagField />
          <PasswordStrength />
        </Reveal>
        <Reveal delay={60} className={COLUMN}>
          <StayCalendar today={today} />
          <CurrencyDemo />
        </Reveal>
        <Reveal delay={120} className={`${COLUMN} md:max-xl:col-span-2`}>
          <FileUpload />
          <Autocomplete />
        </Reveal>
      </div>
    </Band>
  );
}
