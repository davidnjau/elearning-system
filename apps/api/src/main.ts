import fastifyMultipart from "@fastify/multipart";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { Logger } from "nestjs-pino";
import { cleanupOpenApiDoc } from "nestjs-zod";
import "reflect-metadata";

import { AppModule } from "./app.module.js";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter.js";
import { validateEnv } from "./config/env.validation.js";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

async function bootstrap(): Promise<void> {
  const env = validateEnv(process.env);

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter(), {
    bufferLogs: true,
    // Needed so the WhatsApp webhook can verify WAHA's HMAC signature
    // against the exact raw bytes it signed, before any JSON parsing.
    rawBody: true,
  });

  await app.register(fastifyMultipart, { limits: { fileSize: MAX_UPLOAD_BYTES } });

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix("api/v1");
  app.useGlobalFilters(new HttpExceptionFilter());

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle("CENTOP Academy API")
      .setDescription(
        "Phase 1 public pages — health, catalog, instructors, content (home/newsletter). " +
          "The full API (auth, commerce, course player, etc.) lands over subsequent phases.",
      )
      .setVersion("0.1.0")
      .build(),
  );
  // Required by nestjs-zod: without this, nullable Zod fields emit OpenAPI
  // 3.1-style `type: [T, "null"]`, which orval's 3.0 validator rejects.
  SwaggerModule.setup("api/docs", app, cleanupOpenApiDoc(document, { version: "3.0" }));

  await app.listen(env.PORT, "0.0.0.0");
}

void bootstrap();
