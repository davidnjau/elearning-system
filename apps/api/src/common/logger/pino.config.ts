import { randomUUID } from "node:crypto";

import type { Params } from "nestjs-pino";

export const pinoConfig: Params = {
  pinoHttp: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
    genReqId: (req) => {
      const existing = req.headers["x-request-id"];
      return typeof existing === "string" ? existing : randomUUID();
    },
    transport:
      process.env.NODE_ENV === "production"
        ? undefined
        : { target: "pino-pretty", options: { singleLine: true } },
  },
};
