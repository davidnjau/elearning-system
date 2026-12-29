import { BadRequestException, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { ApiExcludeEndpoint } from "@nestjs/swagger";
import type { FastifyRequest } from "fastify";

import { SessionGuard } from "../../auth/guards/session.guard.js";
import { StorageService } from "../services/storage.service.js";

/// Public-image uploads only (profile pictures, course thumbnails, the
/// platform logo) — returns a URL, doesn't itself decide who's allowed to
/// attach that URL to what. Each consuming endpoint (set avatar, set course
/// thumbnail, set platform logo) enforces its own authorization separately.
@Controller("uploads")
@UseGuards(SessionGuard)
export class UploadsController {
  constructor(private readonly storageService: StorageService) {}

  @Post("image")
  @ApiExcludeEndpoint()
  async uploadImage(@Req() req: FastifyRequest): Promise<{ url: string }> {
    const file = await req.file();
    if (!file) throw new BadRequestException("No file provided");
    const buffer = await file.toBuffer();
    const url = await this.storageService.uploadPublicImage(buffer, file.mimetype, "uploads");
    return { url };
  }
}
