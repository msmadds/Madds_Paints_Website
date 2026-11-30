import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatDate, formatMoney } from "@/lib/format";
import { contactSuggestions } from "@/lib/commission-tracker";
import { planBalance, planOverdue, planPaid, planStatusLabel } from "@/lib/payment-tracker";
import { SubmitButton } from "@/components/admin/buttons";
import { CommissionPaymentFields } from "@/components/admin/commission-job-fields";
import { PaymentPlanFields } from "@/components/admin/payment-plan-fields";
import { Flash, PageTitle, Panel, Pill } from "@/components/admin/ui";
import { addPlanPayment, deletePaymentPlan, deletePlanPayment, updatePaymentPlan } from "../../../actions";

export const metadata = { title: "Payment tracker" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> };

export default async function PaymentPlanPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [plan, suggestions] = await Promise.all([
    db.query.paymentPlans.findFirst({
      where: eq(schema.paymentPlans.id, id),
      with: {
        payments: { orderBy: [asc(schema.paymentPlanPayments.paidOn), asc(schema.paymentPlanPayments.createdAt)] },
        artwork: { columns: { id: true, status: true } },
      },
    }),
    contactSuggestions(),
  ]);
  if (!plan) notFound();
  const paid = planPaid(plan);
  const balance = planBalance(plan);
  const st = planStatusLabel(plan);

  return (
    <div className="max-w-5xl">
      <Link href="/admin/payment-tracker" className="text-[0.875rem] text-stone hover:text-graphite">Payment tracker</Link>
      <PageTitle actions={<Pill value={st.value}>{st.label}</Pill>}>{plan.clientName}</PageTitle>
      <Flash {...sp} />

      <p className="-mt-4 mb-6 text-[0.9375rem]">
        Painting:{" "}
        {plan.artwork ? (
          <Link href={`/admin/artworks/${plan.artwork.id}`} className="link work-title">{plan.artworkTitle}</Link>
        ) : (
          <span className="work-title">{plan.artworkTitle}</span>
        )}
        {plan.terms && <span className="text-stone"> · {plan.terms}</span>}
        {plan.handedOverOn && <span className="text-stone"> · handed over {formatDate(plan.handedOverOn)}</span>}
      </p>

      <div className="mb-8 grid grid-cols-3 gap-3">
        {[
          { label: "Agreed price", value: formatMoney(plan.price, plan.currency) },
          { label: "Received", value: formatMoney(paid, plan.currency) },
          { label: plan.status === "returned" ? "Owed (returned)" : "Still owed", value: formatMoney(balance, plan.currency) },
        ].map((s) => (
          <div key={s.label} className="border border-rule bg-white p-4">
            <p className="text-[1.375rem] leading-none font-semibold tabular-nums">{s.value}</p>
            <p className="mt-2 text-[0.8125rem] text-stone">{s.label}</p>
          </div>
        ))}
      </div>
      {planOverdue(plan) && <p className="-mt-4 mb-8 text-[0.9375rem] text-reddot">The full amount was due on {formatDate(plan.dueOn)}.</p>}
      {plan.status === "returned" && plan.artwork?.status === "sold" && (
        <p className="-mt-4 mb-8 text-[0.9375rem]">
          The painting is still marked Sold on the website. To put it back on sale,{" "}
          <Link href={`/admin/artworks/${plan.artwork.id}`} className="link">open the painting</Link> and set its status to Available.
        </p>
      )}

      <div className="grid gap-8">
        <Panel title="Payments" description="Record each amount as it comes in.">
          {plan.payments.length > 0 ? (
            <ul className="mb-6 divide-y divide-rule border border-rule">
              {plan.payments.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <span>
                    <span className="block font-semibold tabular-nums">{formatMoney(p.amount, plan.currency)}</span>
                    <span className="text-[0.8125rem] text-stone">{[formatDate(p.paidOn), p.method, p.note].filter(Boolean).join(" · ")}</span>
                  </span>
                  <form action={deletePlanPayment}>
                    <input type="hidden" name="planId" value={plan.id} />
                    <input type="hidden" name="paymentId" value={p.id} />
                    <SubmitButton variant="quiet" pendingText="…" confirm={`Remove the payment of ${formatMoney(p.amount, plan.currency)}?`}>Remove</SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-6 text-[0.9375rem] text-stone">No payments recorded yet.</p>
          )}
          <form action={addPlanPayment}>
            <input type="hidden" name="planId" value={plan.id} />
            <CommissionPaymentFields />
            <div className="mt-5"><SubmitButton variant="secondary">Record payment</SubmitButton></div>
          </form>
        </Panel>

        <form action={updatePaymentPlan}>
          <input type="hidden" name="id" value={plan.id} />
          <Panel title="Details">
            <PaymentPlanFields plan={plan} suggestions={suggestions} />
            <div className="mt-6"><SubmitButton>Save</SubmitButton></div>
          </Panel>
        </form>

        <Panel title="Remove from tracker" description="Deletes this record and its payments. The painting itself and its status are not changed. If the painting came back, set the status to Painting returned instead to keep a record.">
          <form action={deletePaymentPlan}>
            <input type="hidden" name="id" value={plan.id} />
            <SubmitButton variant="danger" pendingText="Removing…" confirm={`Remove ${plan.clientName}'s record and payments from the tracker?`}>Remove from tracker</SubmitButton>
          </form>
        </Panel>
      </div>
    </div>
  );
}
