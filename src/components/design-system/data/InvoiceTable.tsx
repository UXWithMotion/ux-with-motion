"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { formatDay, inr, toKey } from "@/lib/design-system/format";
import { Avatar, Pill } from "../ui/Bits";
import { Button } from "../ui/Button";
import { Icon, type IconName } from "../ui/Icon";
import { Menu } from "../ui/Menu";
import { Pagination } from "../ui/Pagination";
import { Swap } from "../ui/Swap";
import { INVOICES, type Invoice, type Status } from "./invoices";

const PAGE_SIZE = 3;
const PILLS = {
  Paid: { tone: "solid", icon: "check" },
  Pending: { tone: "soft", icon: "clock" },
  Overdue: { tone: "strong", icon: "warning" },
} as const satisfies Record<Status, { tone: string; icon: IconName }>;

type ColumnId = "customer" | "number" | "date" | "status" | "amount";
const COLUMNS: { id: ColumnId; label: string; width?: string; sort: (invoice: Invoice) => string | number }[] = [
  { id: "customer", label: "Customer", width: "262px", sort: (invoice) => invoice.customer },
  { id: "number", label: "Invoice", width: "116px", sort: (invoice) => invoice.number },
  { id: "date", label: "Date", width: "126px", sort: (invoice) => toKey(invoice.date) },
  { id: "status", label: "Status", width: "120px", sort: (invoice) => invoice.status },
  { id: "amount", label: "Amount", sort: (invoice) => invoice.amount },
];

type Sort = { column: ColumnId; direction: 1 | -1 };

function selectRows(filter: Status | null, sort: Sort): Invoice[] {
  const column = COLUMNS.find((item) => item.id === sort.column) ?? COLUMNS[1];
  return INVOICES.filter((invoice) => !filter || invoice.status === filter).toSorted((a, b) => {
    const [x, y] = [column.sort(a), column.sort(b)];
    return (x < y ? -1 : x > y ? 1 : b.number - a.number) * sort.direction;
  });
}

function toCsv(rows: readonly Invoice[]): string {
  const lines = rows.map((row) =>
    [row.customer, row.email, `INV-${row.number}`, formatDay(row.date), row.status, row.amount.toFixed(2)].join(","),
  );
  return ["Customer,Email,Invoice,Date,Status,Amount (INR)", ...lines].join("\n");
}

export function InvoiceTable() {
  const [filter, setFilter] = useState<Status | null>(null);
  const [sort, setSort] = useState<Sort>({ column: "number", direction: -1 });
  const [page, setPage] = useState(2);
  const [exported, setExported] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const rows = selectRows(filter, sort);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const visible = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pickFilter = (next: Status | null) => () => {
    setFilter(next);
    setPage(1);
  };
  const pickSort = (column: ColumnId) => {
    setSort((current) => ({ column, direction: current.column === column && current.direction === 1 ? -1 : 1 }));
    setPage(1);
  };
  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoices${filter ? `-${filter.toLowerCase()}` : ""}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setExported(false), 1600);
  };

  return (
    <div className="rounded-[calc(16px*var(--ds-r))] border border-(--ds-gray-5) bg-(--ds-surface)">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3.5">
        <h3 className="ds-md">Recent invoices</h3>
        <div className="flex gap-2.5">
          <Menu
            label="Filter by status"
            align="end"
            panelClassName="w-[190px]"
            items={[
              { id: "all", label: "All invoices", strong: filter === null, onSelect: pickFilter(null) },
              "divider",
              ...(Object.keys(PILLS) as Status[]).map((status) => ({
                id: status, label: status, icon: PILLS[status].icon, strong: filter === status, onSelect: pickFilter(status),
                hint: String(INVOICES.filter((invoice) => invoice.status === status).length),
              })),
            ]}
            trigger={(props) => (
              <Button variant="outline" size="sm" {...props}>
                <Icon name="filter" size={18} filled={filter !== null} />
                <Swap id={filter ?? "filter"} y={6}>{filter ?? "Filter"}</Swap>
              </Button>
            )}
          />
          <Button size="sm" className="min-w-[118px]" onClick={exportCsv}>
            <Swap id={exported ? "done" : "export"} y={6}>
              <Icon name={exported ? "check" : "download"} size={18} />{exported ? "Saved" : "Export"}
            </Swap>
          </Button>
        </div>
      </div>

      <div className="ds-scroll overflow-x-auto border-y border-(--ds-gray-5)" tabIndex={0} role="region" aria-label="Recent invoices table">
        <table className="w-full min-w-[716px] table-fixed border-collapse text-left">
          <colgroup>{COLUMNS.map((column) => <col key={column.id} style={{ width: column.width }} />)}</colgroup>
          <thead className="bg-(--ds-gray-2)">
            <tr>
              {COLUMNS.map((column) => {
                const active = sort.column === column.id;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={active ? (sort.direction === 1 ? "ascending" : "descending") : "none"}
                    className={cn("px-4 py-2.5", column.id !== "customer" && "pl-0", column.id === "amount" && "text-right")}
                  >
                    <button
                      type="button"
                      className={cn("ds-cap group flex items-center gap-1 rounded font-normal transition-colors duration-(--ds-t) hover:text-(--ds-gray-12)", active ? "text-(--ds-gray-12)" : "text-(--ds-gray-11)", column.id === "amount" && "ml-auto flex-row-reverse")}
                      onClick={() => pickSort(column.id)}
                    >
                      {column.label}
                      <Icon
                        name="chevron-down"
                        size={12}
                        className={cn("transition-[opacity,transform] duration-200", active ? "opacity-100" : "opacity-0 group-hover:opacity-50")}
                        style={{ transform: active && sort.direction === 1 ? "rotate(180deg)" : undefined }}
                      />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          {/* A new key per view replays the short blur-in on each row. */}
          <tbody key={`${filter}-${sort.column}-${sort.direction}-${page}`}>
            {visible.map((invoice, index) => (
              <tr key={invoice.number} className="ds-row ds-row-hover h-[59px] border-t border-(--ds-gray-5)" style={{ "--i": index } as CSSProperties}>
                <td className="pl-4 pr-4">
                  <span className="flex items-center gap-2">
                    <Avatar size={32}>{invoice.initials}</Avatar>
                    <span className="flex min-w-0 flex-col">
                      <span className="ds-label truncate">{invoice.customer}</span>
                      <span className="ds-cap truncate text-(--ds-gray-11)">{invoice.email}</span>
                    </span>
                  </span>
                </td>
                <td className="ds-sm tabular-nums">INV-{invoice.number}</td>
                <td className="ds-sm tabular-nums">{formatDay(invoice.date)}</td>
                <td><Pill tone={PILLS[invoice.status].tone} icon={PILLS[invoice.status].icon}>{invoice.status}</Pill></td>
                <td className="ds-label pr-4 text-right tabular-nums">{inr(invoice.amount, 2)}</td>
              </tr>
            ))}
            {Array.from({ length: PAGE_SIZE - visible.length }, (_, index) => (
              <tr key={`blank-${index}`} aria-hidden="true" className="h-[59px]"><td colSpan={COLUMNS.length} /></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5">
        <p className="ds-cap text-(--ds-gray-11)" aria-live="polite">Showing {visible.length} of {rows.length}</p>
        <Pagination label="Invoice pages" page={page} count={pages} onChange={setPage} />
      </div>
    </div>
  );
}
