"use client";

import { useState } from "react";
import { CurrencyInput, type Money } from "./CurrencyInput";

export function CurrencyDemo() {
  const [money, setMoney] = useState<Money>({ currency: "INR", text: "24500.00" });
  return <CurrencyInput value={money} onChange={setMoney} balance={182340.55} />;
}
