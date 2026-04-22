import { BuilderWorkspace } from "@/components/BuilderWorkspace";
import { Toolbar } from "@/components/Toolbar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Builder | Build a Bouquet",
  description:
    "Compose a custom pipe-cleaner bouquet with our luxury builder experience.",
};

export default function BuilderPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--color-parchment)]">
      <Toolbar />
      <BuilderWorkspace />
    </div>
  );
}
