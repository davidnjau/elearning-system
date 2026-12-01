import { randomBytes } from "node:crypto";

import type { NewsletterSubscribeResponse } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { NewsletterRepository } from "../repositories/newsletter.repository.js";

import { NewsletterMailerService } from "./newsletter-mailer.service.js";

@Injectable()
export class NewsletterService {
  constructor(
    private readonly newsletterRepository: NewsletterRepository,
    private readonly mailer: NewsletterMailerService,
  ) {}

  async subscribe(email: string): Promise<NewsletterSubscribeResponse> {
    const existing = await this.newsletterRepository.findByEmail(email);

    if (existing?.confirmedAt) {
      return { status: "already_subscribed" };
    }

    // Never leak whether an email exists unconfirmed vs. doesn't exist at
    // all — avoid an enumeration oracle. Both cases respond the same way.
    const confirmToken = existing?.confirmToken ?? randomBytes(32).toString("hex");
    if (!existing) {
      await this.newsletterRepository.create(email, confirmToken);
    }

    this.mailer.sendConfirmationEmail(email, confirmToken);
    return { status: "pending_confirmation" };
  }

  async confirm(confirmToken: string): Promise<boolean> {
    const subscriber = await this.newsletterRepository.findByConfirmToken(confirmToken);
    if (!subscriber) {
      return false;
    }
    await this.newsletterRepository.confirm(subscriber.id);
    return true;
  }
}
