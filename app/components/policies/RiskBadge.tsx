import { getRiskLevel } from "../../lib/policies";

export function RiskBadge({ risk }: { risk: number }) {
  const level = getRiskLevel(risk);
  return (
    <span className={`risk-badge ${level.toLowerCase()}`}>
      {level} <b>{risk.toFixed(2)}</b>
    </span>
  );
}

