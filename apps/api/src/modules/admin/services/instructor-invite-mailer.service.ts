import { Injectable, Logger } from "@nestjs/common";

/// Stub mailer — no email provider is wired until Phase 2+ (Resend/SES),
/// mirrors content/services/newsletter-mailer.service.ts. Only the email
/// path actually "sends" anything right now; phone-only invites have no
/// delivery mechanism yet (Africa's Talking isn't wired) and would need the
/// admin to relay the accept link manually.
@Injectable()
export class InstructorInviteMailerService {
  private readonly logger = new Logger(InstructorInviteMailerService.name);

  sendInviteEmail(email: string, name: string, rawToken: string): void {
    this.logger.log(
      `instructor invite email (stub — no provider wired yet): email=${email} name=${name} acceptToken=${rawToken}`,
    );
  }
}
