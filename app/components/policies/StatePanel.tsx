import { getErrorCode } from "../../lib/formatters";

export function StatePanel({
  tone = "neutral",
  title,
  message,
  error,
  actionLabel,
  onAction,
}: {
  tone?: "neutral" | "danger";
  title: string;
  message: string;
  error?: Error;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="state-panel">
      <div className={`state-icon ${tone}`}>{tone === "danger" ? "!" : "⌕"}</div>
      <h2>{title}</h2>
      <p>{message}</p>
      {error && <code>{getErrorCode(error)}</code>}
      <button className="button button-primary" type="button" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}

