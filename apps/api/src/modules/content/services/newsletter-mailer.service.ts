import { Injectable, Logger } from "@nestjs/common";

/// Stub mailer — no email provider is wired until Phase 2+ (Resend/SES).
/// Swapping this for a real implementation is a one-file change: keep the
/// same method signature and inject it wherever `NewsletterService` needs
/// to actually send mail.
@Injectable()
export class NewsletterMailerService {
  private readonly logger = new Logger(NewsletterMailerService.name);

  sendConfirmationEmail(email: string, confirmToken: string): void {
    this.logger.log(
      `newsletter confirmation email (stub — no provider wired yet): email=${email} confirmToken=${confirmToken}`,
    );
  }
}
