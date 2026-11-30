import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatDate, formatMoney } from "@/lib/format";
import { todayKey } from "@/lib/commission-tracker";
import { planBalance, planOverdue, planPaid, planPaidInFull, planStatusLabel, type PlanWithPayments } from "@/lib/payment-tracker";
import { Flash, PageTitle, Pill } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Payment tracker" };

const FILTERS: { value: string; label: string; test: (p: PlanWithPayments) => boolean }[] = [
  { value: "owing", label: "Still owing", test: (p) => planBalance(p) > 0 },
  { value: "paid", label: "Paid in full", test: planPaidInFull },
  { value: "returned", label: "Returned", test: (p) => p.status === "returned" },
  { value: "all", label: "All", test: () => true },
];

export default async function PaymentTracker({ searchParams }: { searchParams: Promise<{ show?: string; ok?: string; error?: string }> }) {
  const { show, ...sp } = await searchParams;
  const plans = await db.query.paymentPlans.findMany({
    orderBy: [desc(schema.paymentPlans.createdAt)],
    with: { payments: { columns: { amount: true } } },
  });
  const filter = FILTERS.find((f) => f.value === show) ?? FILTERS[0];
  const today = todayKey();
  const rows = plans.filter(filter.test).sort((a, b) => {
    // Owing: soonest due date first, undated last.
    if (filter.value !== "owing") return 0;
    const ad = a.dueOn ?? "9999";
    const bd = b.dueOn ?? "9999";
    return ad < bd ? -1 : ad > bd ? 1 : 0;
  });

  const owed = plans.reduce((s, p) => s + planBalance(p), 0);
  const received = plans.reduce((s, p) => s + planPaid(p), 0);
  const overdue = plans.filter((p) => planOverdue(p, today)).length;
  const stats = [
    { label: "Paintings still being paid for", value: String(plans.filter((p) => planBalance(p) > 0).length) },
    { label: "Received so far", value: formatMoney(received) },
    { label: "Still owed to you", value: formatMoney(owed) },
    { label: "Past the due date", value: String(overdue) },
  ];

  return (
    <div className="max-w-6xl">
      <PageTitle>Payment tracker</PageTitle>
      <Flash {...sp} />
      <p className="mb-6 max-w-2xl text-[0.9375rem] text-stone">
        Paintings that someone has taken now and is paying for later, in instalments or at the end of the month. To add one,
        open the painting under <Link href="/admin/artworks" className="link">Artworks &amp; prints</Link> and use{" "}
        <strong>Add to payment tracker</strong>.
      </p>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border border-rule bg-white p-4">
            <p className="text-[1.5rem] leading-none font-semibold tabular-nums">{s.value}</p>
            <p className="mt-2 text-[0.8125rem] text-stone">{s.label}</p>
          </div>
        ))}
      </div>

      <nav className="mt-8 mb-4 flex flex-wrap gap-2 text-[0.875rem]">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value === "owing" ? "/admin/payment-tracker" : `/admin/payment-tracker?show=${f.value}`}
            className={cn("rounded-full border px-3 py-1.5", f.value === filter.value ? "border-graphite bg-graphite text-wall" : "border-rule bg-white hover:border-graphite")}
          >
            {f.label} ({plans.filter(f.test).length})
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="border border-rule bg-white p-5 text-stone">
          {plans.length === 0 ? "Nothing in the tracker yet." : "Nothing in this list."}
        </p>
      ) : (
        <div className="overflow-x-auto border border-rule bg-white">
          <table className="w-full min-w-[48rem] text-left text-[0.9375rem]">
            <thead className="border-b border-rule text-[0.8125rem] text-stone">
              <tr>
                <th className="p-3 font-medium">Who and which painting</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Due</th>
                <th className="p-3 text-right font-medium">Price</th>
                <th className="p-3 text-right font-medium">Paid</th>
                <th className="p-3 text-right font-medium">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {rows.map((p) => {
                const balance = planBalance(p);
                const st = planStatusLabel(p);
                const late = planOverdue(p, today);
                return (
                  <tr key={p.id} className="hover:bg-wall">
                    <td className="p-3">
                      <Link href={`/admin/payment-tracker/${p.id}`} className="block">
                        <span className="block font-semibold">{p.clientName}</span>
                        <span className="work-title text-[0.9375rem] text-stone">{p.artworkTitle}</span>
                        {p.terms && <span className="block text-[0.8125rem] text-stone">{p.terms}</span>}
                      </Link>
                    </td>
                    <td className="p-3"><Pill value={st.value}>{st.label}</Pill></td>
                    <td className={cn("p-3 text-[0.875rem]", late && "font-semibold text-reddot")}>
                      {formatDate(p.dueOn) || <span className="text-stone">Not set</span>}
                      {late && " (late)"}
                    </td>
                    <td className="p-3 text-right tabular-nums">{formatMoney(p.price, p.currency)}</td>
                    <td className="p-3 text-right tabular-nums">{formatMoney(planPaid(p), p.currency)}</td>
                    <td className={cn("p-3 text-right tabular-nums", balance > 0 && "font-semibold")}>
                      {balance > 0 ? formatMoney(balance, p.currency) : <span className="text-stone">Nothing owed</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
