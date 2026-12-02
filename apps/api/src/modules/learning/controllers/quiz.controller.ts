import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  StartQuizAttemptResponseDto,
  SubmitQuizAttemptRequestDto,
  SubmitQuizAttemptResponseDto,
} from "../dto/learning.dto.js";
import { QuizService } from "../services/quiz.service.js";

@Controller()
@UseGuards(SessionGuard)
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Post("quizzes/:id/attempts")
  @ApiOperation({ summary: "Start a quiz attempt for the signed-in, enrolled learner" })
  @ApiOkResponse({ type: StartQuizAttemptResponseDto })
  startAttempt(
    @Param("id") quizId: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StartQuizAttemptResponseDto> {
    return this.quizService.startAttempt(user.id, quizId);
  }

  @Post("attempts/:id/submit")
  @ApiOperation({ summary: "Submit answers for a quiz attempt and get the graded result" })
  @ApiOkResponse({ type: SubmitQuizAttemptResponseDto })
  submitAttempt(
    @Param("id") attemptId: string,
    @Body() body: SubmitQuizAttemptRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<SubmitQuizAttemptResponseDto> {
    return this.quizService.submitAttempt(user.id, attemptId, body.answers);
  }
}
