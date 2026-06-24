import type { ActivityCategory } from "./types";

export const CATEGORIES: {
  id: ActivityCategory;
  label: string;
  description: string;
  color: string;
}[] = [
  {
    id: "automation",
    label: "Automatizare",
    description: "Task-uri repetitive și workflow-uri",
    color: "#6366f1",
  },
  {
    id: "backup",
    label: "Backup",
    description: "Copii de siguranță și arhivare",
    color: "#22c55e",
  },
  {
    id: "devops",
    label: "DevOps",
    description: "Deploy, build și CI/CD",
    color: "#f59e0b",
  },
  {
    id: "monitoring",
    label: "Monitorizare",
    description: "Health checks și alerte",
    color: "#06b6d4",
  },
  {
    id: "utilities",
    label: "Utilitare",
    description: "Scripturi generale de sistem",
    color: "#a855f7",
  },
  {
    id: "custom",
    label: "Custom",
    description: "Scripturi personalizate",
    color: "#ec4899",
  },
];

export function getCategoryMeta(id: ActivityCategory) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[5];
}
