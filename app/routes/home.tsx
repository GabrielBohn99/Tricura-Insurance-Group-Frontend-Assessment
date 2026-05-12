import { PolicyDashboard } from "../features/policies/PolicyDashboard";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Policy Dashboard" },
    { name: "description", content: "Explore and manage policy risk." },
  ];
}

export default function Home() {
  return <PolicyDashboard />;
}
