import { Injectable, Logger } from "@nestjs/common";

/// Stub mailer — no email provider is wired until Phase 2+ (Resend/SES),
/// mirrors admin/services/instructor-invite-mailer.service.ts. Logs the
/// reset link so it can be grabbed from server logs during local/staging use.
@Injectable()
export class PasswordResetMailerService {
  private readonly logger = new Logger(PasswordResetMailerService.name);

  sendResetEmail(email: string, name: string, rawToken: string): void {
    const resetUrl = `${process.env.APP_URL ?? ""}/reset-password?token=${rawToken}`;
    this.logger.log(
      `password reset email (stub — no provider wired yet): email=${email} name=${name} resetUrl=${resetUrl}`,
    );
  }
}
