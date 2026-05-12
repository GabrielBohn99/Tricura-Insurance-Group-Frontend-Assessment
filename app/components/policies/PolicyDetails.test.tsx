import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PolicyDetail } from "../../lib/policies";
import { PolicyDetails } from "./PolicyDetails";

const policy: PolicyDetail = {
  id: "POL-1004",
  accountName: "Northstar Care Group",
  region: "Southwest",
  facilities: 14,
  effectiveDate: "2026-06-12",
  premium: 289340,
  claimsTotal: 312500,
  renewal: {
    effectiveDate: "2026-06-12",
    daysUntilRenewal: 40,
  },
  financials: {
    premium: 289340,
    claimsTotal: 312500,
    reimbursementRisk: 0.71,
  },
  compliance: {
    missing: 5,
    expired: 0,
    items: [
      {
        name: "Billing Documentation",
        dueDate: "2000-05-10T12:00:00Z",
        severity: "high",
      },
      {
        name: "Care Plan",
        dueDate: "2999-06-10T12:00:00Z",
        severity: "medium",
      },
    ],
  },
};

describe("PolicyDetails", () => {
  it("shows missing and expired counts received from the backend", () => {
    render(<PolicyDetails policy={policy} onEdit={vi.fn()} />);

    expect(screen.getByText("Compliance · 5 missing · 0 expired")).toBeInTheDocument();
    expect(screen.getByText("Due May 10, 2000")).toBeInTheDocument();
    expect(screen.getByText("Due Jun 10, 2999")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
  });

  it("calls onEdit from the compliance section", async () => {
    const onEdit = vi.fn();
    render(<PolicyDetails policy={policy} onEdit={onEdit} />);

    screen.getByRole("button", { name: /edit/i }).click();

    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
