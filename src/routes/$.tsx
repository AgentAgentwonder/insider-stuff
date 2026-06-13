import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { AppRouter } from "@/app/router";

export const Route = createFileRoute("/$")({
  component: () => <ClientOnly fallback={null}><AppRouter /></ClientOnly>,
});