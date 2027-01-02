import type {
  CohortMember,
  CohortMessage,
  CohortMessagePage,
  CohortSummary,
} from "@centop/contracts";
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  AddCohortMemberRequestDto,
  CohortMemberDto,
  CohortMessageDto,
  CohortMessagePageDto,
  CohortMessagesQueryDto,
  CohortSummaryDto,
  CreateCohortRequestDto,
  SendCohortMessageRequestDto,
  UpdateCohortMemberRoleRequestDto,
  UpdateCohortRequestDto,
} from "../dto/cohort.dto.js";
import { CohortMembersService } from "../services/cohort-members.service.js";
import { CohortMessagesService } from "../services/cohort-messages.service.js";
import type { RequestingUser } from "../services/cohorts.service.js";
import { CohortsService } from "../services/cohorts.service.js";

function toRequestingUser(user: UserWithRoles): RequestingUser {
  return { id: user.id, isAdmin: user.roles.some((role) => role.role === "ADMIN") };
}

@Controller("cohorts")
@UseGuards(SessionGuard)
export class CohortsController {
  constructor(
    private readonly cohortsService: CohortsService,
    private readonly membersService: CohortMembersService,
    private readonly messagesService: CohortMessagesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: "List cohorts you manage or belong to (all of them, if you're an admin)",
  })
  @ApiOkResponse({ type: CohortSummaryDto, isArray: true })
  list(@CurrentUser() user: UserWithRoles): Promise<CohortSummary[]> {
    return this.cohortsService.list(toRequestingUser(user));
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles("ADMIN", "INSTRUCTOR")
  @ApiOperation({ summary: "Create a cohort (you become its owner and first cohort admin)" })
  @ApiOkResponse({ type: CohortSummaryDto })
  create(
    @Body() body: CreateCohortRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortSummary> {
    return this.cohortsService.create(toRequestingUser(user), body);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single cohort's settings summary" })
  @ApiOkResponse({ type: CohortSummaryDto })
  getById(@Param("id") id: string, @CurrentUser() user: UserWithRoles): Promise<CohortSummary> {
    return this.cohortsService.getSummary(toRequestingUser(user), id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a cohort's settings (owner or platform admin only)" })
  @ApiOkResponse({ type: CohortSummaryDto })
  update(
    @Param("id") id: string,
    @Body() body: UpdateCohortRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortSummary> {
    return this.cohortsService.update(toRequestingUser(user), id, body);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete a cohort (owner or platform admin only)" })
  delete(@Param("id") id: string, @CurrentUser() user: UserWithRoles): Promise<void> {
    return this.cohortsService.delete(toRequestingUser(user), id);
  }

  @Get(":id/members")
  @ApiOperation({ summary: "List a cohort's members" })
  @ApiOkResponse({ type: CohortMemberDto, isArray: true })
  listMembers(
    @Param("id") id: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortMember[]> {
    return this.membersService.list(toRequestingUser(user), id);
  }

  @Post(":id/members")
  @ApiOperation({
    summary: "Add a member by email or phone (owner, platform admin, or cohort admin)",
  })
  @ApiOkResponse({ type: CohortMemberDto })
  addMember(
    @Param("id") id: string,
    @Body() body: AddCohortMemberRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortMember> {
    return this.membersService.add(toRequestingUser(user), id, body);
  }

  @Patch(":id/members/:userId")
  @ApiOperation({ summary: "Change a member's cohort role" })
  @ApiOkResponse({ type: CohortMemberDto })
  updateMemberRole(
    @Param("id") id: string,
    @Param("userId") userId: string,
    @Body() body: UpdateCohortMemberRoleRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortMember> {
    return this.membersService.updateRole(toRequestingUser(user), id, userId, body);
  }

  @Delete(":id/members/:userId")
  @ApiOperation({ summary: "Remove a member from a cohort" })
  removeMember(
    @Param("id") id: string,
    @Param("userId") userId: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<void> {
    return this.membersService.remove(toRequestingUser(user), id, userId);
  }

  @Get(":id/messages")
  @ApiOperation({
    summary:
      "List a page of a cohort's conversation — pass `before` for older history, `after` to poll for new arrivals, neither for the initial most-recent page",
  })
  @ApiOkResponse({ type: CohortMessagePageDto })
  listMessages(
    @Param("id") id: string,
    @Query() query: CohortMessagesQueryDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortMessagePage> {
    return this.messagesService.list(toRequestingUser(user), id, query);
  }

  @Post(":id/messages")
  @ApiOperation({ summary: "Post a message to a cohort's conversation" })
  @ApiOkResponse({ type: CohortMessageDto })
  sendMessage(
    @Param("id") id: string,
    @Body() body: SendCohortMessageRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CohortMessage> {
    return this.messagesService.send(toRequestingUser(user), id, body);
  }
}
