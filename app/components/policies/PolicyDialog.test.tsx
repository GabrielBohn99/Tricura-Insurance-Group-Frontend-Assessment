import { render, screen } from "@testing-library/react";
import type React from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { emptyPolicyForm, type PolicyFormState } from "../../lib/policy-form";
import { PolicyDialog } from "./PolicyDialog";

function renderDialog(initialState: PolicyFormState = emptyPolicyForm()) {
  let state = initialState;
  const onChange = vi.fn((nextState: PolicyFormState) => {
    state = nextState;
    rerenderDialog();
  });
  const onSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault());

  const props = {
    mode: "edit",
    policyId: "POL-1004",
    formState: state,
    onChange,
    onClose: vi.fn(),
    onSubmit,
    isMutating: false,
    error: "",
  };

  const { rerender } = render(<PolicyDialog {...props} />);
  const rerenderDialog = () => rerender(<PolicyDialog {...props} formState={state} />);

  return { onChange, onSubmit };
}

describe("PolicyDialog", () => {
  it("uses a free text input for pending review type", async () => {
    const user = userEvent.setup();
    const initialState = {
      ...emptyPolicyForm(),
      pendingReviews: [{ type: "License", dueDate: "2026-06-01", severity: "medium" }],
    };

    const { onChange } = renderDialog(initialState);
    const typeInput = screen.getByLabelText("Type");

    await user.clear(typeInput);
    await user.type(typeInput, "Custom Accreditation");

    expect(typeInput).toHaveValue("Custom Accreditation");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        pendingReviews: [expect.objectContaining({ type: "Custom Accreditation" })],
      }),
    );
  });

  it("adds and removes pending review rows", async () => {
    const user = userEvent.setup();
    renderDialog();

    expect(screen.queryByLabelText("Type")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /\+ add review/i }));
    expect(screen.getByLabelText("Type")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /remove review/i }));
    expect(screen.queryByLabelText("Type")).not.toBeInTheDocument();
  });
});
