import type { PaymentPlan } from "@/db/schema";
import { Input, Select, Textarea } from "./ui";
import { ClientContactFields, type ContactSuggestion } from "./client-contact-fields";

/** Who has the painting, the agreed price and how they will pay. Ids are prefixed so the form can sit on the artwork page. */
export function PaymentPlanFields({
  plan,
  defaultPrice,
  suggestions,
}: {
  plan?: PaymentPlan;
  defaultPrice?: number | null;
  suggestions: ContactSuggestion[];
}) {
  return (
    <div className="grid gap-5 md:grid-cols-6">
      <ClientContactFields name={plan?.clientName} contact={plan?.clientContact} suggestions={suggestions} />
      <Input
        id="plan-price"
        label="Agreed price (TZS)"
        name="planPrice"
        inputMode="numeric"
        required
        defaultValue={plan?.price ?? defaultPrice ?? ""}
        hint="The full amount they will pay."
        className="md:col-span-2"
      />
      <Input
        id="plan-terms"
        label="How they will pay"
        name="terms"
        defaultValue={plan?.terms}
        placeholder="3 monthly instalments / end of month"
        className="md:col-span-4"
      />
      <Input id="plan-handed" label="Painting handed over on" name="handedOverOn" type="date" defaultValue={plan?.handedOverOn ?? ""} className="md:col-span-2" />
      <Input id="plan-due" label="Full amount due by" name="dueOn" type="date" defaultValue={plan?.dueOn ?? ""} className="md:col-span-2" />
      {plan && (
        <Select id="plan-status" label="Status" name="planStatus" defaultValue={plan.status} className="md:col-span-2">
          <option value="active">With the client</option>
          <option value="returned">Painting returned</option>
        </Select>
      )}
      <Textarea id="plan-notes" label="Notes (private)" name="planNotes" defaultValue={plan?.notes} rows={3} className="md:col-span-6" />
    </div>
  );
}
