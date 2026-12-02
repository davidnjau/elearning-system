import { ArrowRight } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";

import { Button } from "../ui/button.js";
import { Input } from "../ui/input.js";

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

function stringField(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

export function ContactForm({
  onSubmit,
}: {
  onSubmit: (values: ContactFormValues) => Promise<void>;
}) {
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void onSubmit({
      name: stringField(data, "name"),
      email: stringField(data, "email"),
      message: stringField(data, "message"),
    }).then(() => {
      setSubmitted(true);
    });
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <label htmlFor={nameId}>Your name</label>
      <Input id={nameId} name="name" required placeholder="Name" />
      <label htmlFor={emailId}>Email address</label>
      <Input id={emailId} name="email" type="email" required placeholder="you@example.com" />
      <label htmlFor={messageId}>A little about your idea</label>
      <textarea
        id={messageId}
        name="message"
        required
        rows={4}
        placeholder="Tell us what you have in mind"
      />
      <Button type="submit">
        {submitted ? "Message sent" : "Send message"}
        <ArrowRight size={16} />
      </Button>
    </form>
  );
}
