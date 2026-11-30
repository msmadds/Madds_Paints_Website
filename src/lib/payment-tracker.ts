import type { PaymentPlan } from "@/db/schema";
import { todayKey } from "@/lib/commission-tracker";

export type PlanWithPayments = PaymentPlan & { payments: { amount: number }[] };

export function planPaid(plan: PlanWithPayments): number {
  return plan.payments.reduce((sum, p) => sum + p.amount, 0);
}

/** What is still owed. A returned painting owes nothing. */
export function planBalance(plan: PlanWithPayments): number {
  if (plan.status === "returned") return 0;
  return Math.max(plan.price - planPaid(plan), 0);
}

export function planPaidInFull(plan: PlanWithPayments): boolean {
  return plan.status === "active" && planBalance(plan) === 0;
}

export function planOverdue(plan: PlanWithPayments, today = todayKey()): boolean {
  return planBalance(plan) > 0 && plan.dueOn !== null && plan.dueOn < today;
}

export function planStatusLabel(plan: PlanWithPayments): { value: string; label: string } {
  if (plan.status === "returned") return { value: "cancelled", label: "Returned" };
  if (planPaidInFull(plan)) return { value: "delivered", label: "Paid in full" };
  if (planPaid(plan) > 0) return { value: "agreed", label: "Paying" };
  return { value: "enquiry", label: "Nothing paid yet" };
}
