import { HomeResponseSchema } from "@centop/contracts";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";

import { fetchHome } from "../../../lib/api-client.js";

export const homeQueryOptions = queryOptions({
  queryKey: ["home"],
  queryFn: async () => HomeResponseSchema.parse(await fetchHome()),
});

export function useHome() {
  return useSuspenseQuery(homeQueryOptions);
}
