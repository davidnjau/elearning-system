import { Catch, HttpException, HttpStatus } from "@nestjs/common";
import type { ArgumentsHost, ExceptionFilter } from "@nestjs/common";
import type { FastifyReply } from "fastify";

/**
 * Maps any thrown error to an RFC 9457 problem+json body, per spec section 6
 * ("errors as RFC 9457 problem+json with a stable `code`").
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<FastifyReply>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const title =
      exception instanceof HttpException
        ? (exception.getResponse() as { message?: string } | string)
        : "Internal Server Error";

    const detail = typeof title === "string" ? title : (title.message ?? "Unexpected error");

    void reply
      .code(status)
      .type("application/problem+json")
      .send({
        type: "about:blank",
        title: HttpStatus[status] ?? "Error",
        status,
        detail,
        code:
          exception instanceof HttpException ? exception.constructor.name : "InternalServerError",
      });
  }
}
