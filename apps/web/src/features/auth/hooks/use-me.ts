import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { fetchMe } from "../../../lib/api-client.js";

export const meQueryOptions = queryOptions({
  queryKey: ["me"],
  queryFn: () => fetchMe(),
});

export function useMe() {
  return useSuspenseQuery(meQueryOptions);
}
