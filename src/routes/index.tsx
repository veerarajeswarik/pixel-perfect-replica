import { createFileRoute } from "@tanstack/react-router";

import { ManagementApp } from "@/components/management-app";
import { DemoStoreProvider } from "@/lib/demo-store";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <DemoStoreProvider>
      <ManagementApp />
    </DemoStoreProvider>
  );
}
