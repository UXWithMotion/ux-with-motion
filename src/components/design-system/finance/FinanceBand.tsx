import { Band } from "../ui/Bits";
import { Reveal } from "../ui/Reveal";
import { BalanceCard, BankCard, PaymentMethods } from "./Accounts";
import { Budgets, Ledger } from "./Activity";
import { FinanceProvider } from "./FinanceProvider";
import { SendMoney, StatusPills, Watchlist } from "./Payments";
import { StatTiles } from "./StatTiles";

const COLUMN = "flex min-w-0 flex-col gap-6";

export function FinanceBand() {
  return (
    <Band id="ds-finance" title="Finance" intro="Balances, cards, ledgers, markets, budgets and payments. Sample figures.">
      <StatTiles />
      <FinanceProvider>
        <div className="grid gap-6 md:grid-cols-2 md:gap-[18px] xl:grid-cols-[360px_minmax(0,1fr)_380px]">
          <Reveal className={COLUMN}>
            <BalanceCard />
            <BankCard />
            <PaymentMethods />
          </Reveal>
          <Reveal delay={60} className={COLUMN}>
            <Ledger />
            <Budgets />
          </Reveal>
          <Reveal delay={120} className={`${COLUMN} md:max-xl:col-span-2 md:max-xl:grid md:max-xl:grid-cols-2 md:max-xl:items-start md:max-xl:gap-[18px]`}>
            <SendMoney />
            <Watchlist />
            <StatusPills />
          </Reveal>
        </div>
      </FinanceProvider>
    </Band>
  );
}
