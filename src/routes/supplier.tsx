import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import type { ReactElement } from "react";
import { toast } from "sonner";

import { Badge, Button, INPUT_CLASS, PageHeader, Panel, ReadOnlyNote } from "@/components/kit";
import { ViewGate } from "@/components/view-gate";
import { formatRm } from "@/lib/format";
import { pageMeta } from "@/lib/page-meta";
import {
  USAGE_LINES,
  lineAmount,
  serviceCharge,
  statementTotal,
  usageSubtotal,
} from "@/store/ipms-model";
import { useIpms } from "@/store/ipms-store";
import { can } from "@/store/roles";

export const Route = createFileRoute("/supplier")({
  head: () => ({
    meta: pageMeta(
      "External Supplier Portal & Monthly Statement",
      "CloudHost MY monthly service usage statement with a 5% service charge and finance payout approval.",
    ),
  }),
  component: SupplierRoute,
});

function SupplierRoute(): ReactElement {
  return (
    <ViewGate view="supplier">
      <SupplierPage />
    </ViewGate>
  );
}

function SupplierPage(): ReactElement {
  const { state, dispatch } = useIpms();
  const approved = state.payoutApprovedAmount !== undefined;
  const canEdit = can(state.role, "editUsage") && !approved;
  const canApprove = can(state.role, "approvePayout");
  const total = statementTotal(state);

  function approve(): void {
    dispatch({ type: "payoutApproved" });
    toast.success(`Payout of ${formatRm(total)} approved`, {
      description: "Monthly Supplier Payouts on the Executive Dashboard is updated.",
    });
  }

  return (
    <>
      <PageHeader
        eyebrow="External Supplier Portal"
        title="Monthly Statement — CloudHost MY"
        description="Service usage for December 2026. Amounts recalculate as units change."
        aside={
          approved ? (
            <Badge tone="success">Payout approved</Badge>
          ) : (
            <Badge tone="warning">Awaiting finance verification</Badge>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="Service usage" description="Edit the units used this month.">
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-5 py-2 font-medium">
                    Service
                  </th>
                  <th scope="col" className="px-3 py-2 text-right font-medium">
                    Rate
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    Units
                  </th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {USAGE_LINES.map((line) => (
                  <tr key={line.key} className="border-b border-border">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-foreground">{line.label}</p>
                      <p className="text-xs text-muted-foreground">per {line.unit}</p>
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-foreground">
                      {formatRm(line.rate)}
                    </td>
                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min={0}
                        step={1}
                        aria-label={`${line.label} units`}
                        className={`${INPUT_CLASS} w-24 font-mono`}
                        value={state.usage[line.key]}
                        disabled={!canEdit}
                        onChange={(event) => {
                          dispatch({
                            type: "usageEdited",
                            key: line.key,
                            quantity: Number(event.target.value),
                          });
                        }}
                      />
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-medium text-foreground">
                      {formatRm(lineAmount(state, line))}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="text-sm">
                <tr>
                  <th
                    scope="row"
                    colSpan={3}
                    className="px-3 pt-4 text-right font-medium text-muted-foreground"
                  >
                    Subtotal
                  </th>
                  <td
                    data-testid="subtotal"
                    className="px-5 pt-4 text-right font-mono text-foreground"
                  >
                    {formatRm(usageSubtotal(state))}
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    colSpan={3}
                    className="px-3 pt-2 text-right font-medium text-muted-foreground"
                  >
                    Service charge (5%)
                  </th>
                  <td
                    data-testid="service-charge"
                    className="px-5 pt-2 text-right font-mono text-foreground"
                  >
                    {formatRm(serviceCharge(state))}
                  </td>
                </tr>
                <tr>
                  <th
                    scope="row"
                    colSpan={3}
                    className="px-3 pt-2 text-right font-semibold text-foreground"
                  >
                    Total payable
                  </th>
                  <td
                    data-testid="statement-total"
                    className="px-5 pt-2 text-right font-mono text-lg font-semibold text-foreground"
                  >
                    {formatRm(total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          {!approved && !can(state.role, "editUsage") && (
            <div className="mt-4">
              <ReadOnlyNote>Only the supplier can edit usage units.</ReadOnlyNote>
            </div>
          )}
          {approved && (
            <div className="mt-4">
              <ReadOnlyNote>This statement is approved, so its units are fixed.</ReadOnlyNote>
            </div>
          )}
        </Panel>

        <Panel title="Finance verification">
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {approved ? "Approved payout" : "Payout due"}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
                {formatRm(state.payoutApprovedAmount ?? total)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Subtotal plus 5% service charge.</p>
            </div>
            {approved ? (
              <p className="flex items-center gap-2 text-sm font-semibold text-success">
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Verified and added to Monthly Supplier Payouts.
              </p>
            ) : (
              <>
                <Button
                  variant="success"
                  className="w-full"
                  disabled={!canApprove}
                  onClick={approve}
                >
                  Finance: Verify &amp; Approve Payout
                </Button>
                {!canApprove && (
                  <ReadOnlyNote>Only the Finance Officer can approve the payout.</ReadOnlyNote>
                )}
              </>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
