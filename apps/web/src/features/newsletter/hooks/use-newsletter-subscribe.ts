import { NewsletterSubscribeResponseSchema } from "@centop/contracts";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { subscribeToNewsletter } from "../../../lib/api-client.js";

export function useNewsletterSubscribe() {
  const mutation = useMutation({
    mutationFn: async (email: string) =>
      NewsletterSubscribeResponseSchema.parse(await subscribeToNewsletter({ data: email })),
  });

  async function submit(email: string) {
    try {
      const result = await mutation.mutateAsync(email);
      toast(
        result.status === "already_subscribed"
          ? "You're already on the list"
          : "Check your inbox to confirm your subscription",
      );
    } catch {
      toast("Something went wrong — please try again.");
    }
  }

  return submit;
}
