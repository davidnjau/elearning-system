import {
  NewsletterSubscribeRequestSchema,
  NewsletterSubscribeResponseSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class NewsletterSubscribeRequestDto extends createZodDto(NewsletterSubscribeRequestSchema) {}
export class NewsletterSubscribeResponseDto extends createZodDto(
  NewsletterSubscribeResponseSchema,
) {}
