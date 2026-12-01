import type { NewsletterSubscriber } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class NewsletterRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<NewsletterSubscriber | null> {
    return this.prisma.newsletterSubscriber.findUnique({ where: { email } });
  }

  create(email: string, confirmToken: string): Promise<NewsletterSubscriber> {
    return this.prisma.newsletterSubscriber.create({ data: { email, confirmToken } });
  }

  findByConfirmToken(confirmToken: string): Promise<NewsletterSubscriber | null> {
    return this.prisma.newsletterSubscriber.findUnique({ where: { confirmToken } });
  }

  confirm(id: string): Promise<NewsletterSubscriber> {
    return this.prisma.newsletterSubscriber.update({
      where: { id },
      data: { confirmedAt: new Date() },
    });
  }
}
