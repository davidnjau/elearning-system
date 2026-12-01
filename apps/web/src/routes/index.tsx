import { PlaceholderButton } from "@centop/ui";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { fetchHealth } from "../lib/api-client";

const healthQueryOptions = queryOptions({
  queryKey: ["health"],
  queryFn: () => fetchHealth(),
});

export const Route = createFileRoute("/")({
  loader: ({ context }) =>
    context.queryClient.query({ ...healthQueryOptions, staleTime: "static" }),
  component: Home,
});

function Home() {
  const health = useSuspenseQuery(healthQueryOptions);

  return (
    <main className="mx-auto my-16 w-[min(42rem,calc(100%-2rem))]">
      <h1 className="text-5xl font-bold tracking-tight text-primary">CENTOP Academy</h1>
      <p className="mt-4 text-foreground">
        Phase 1 scaffold — API status: <strong>{health.data.status}</strong> (db connected:{" "}
        {String(health.data.dbConnected)})
      </p>
      <PlaceholderButton className="mt-6">Explore courses</PlaceholderButton>
    </main>
  );
}
