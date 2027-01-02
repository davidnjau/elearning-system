import type {
  AddCohortMemberRequest,
  CohortMessage,
  CreateCohortRequest,
  SendCohortMessageRequest,
  UpdateCohortMemberRoleRequest,
  UpdateCohortRequest,
} from "@centop/contracts";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import {
  addCohortMember,
  createCohort,
  deleteCohort,
  fetchCohort,
  fetchCohortMembers,
  fetchCohortMessages,
  fetchCohorts,
  removeCohortMember,
  sendCohortMessage,
  updateCohort,
  updateCohortMemberRole,
} from "../../../lib/api-client.js";

const MESSAGE_PAGE_SIZE = 50;
const POLL_INTERVAL_MS = 8000;

export const cohortsQueryOptions = queryOptions({
  queryKey: ["cohorts"],
  queryFn: () => fetchCohorts(),
});

export function useCohorts() {
  return useQuery(cohortsQueryOptions);
}

export function cohortQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["cohorts", id],
    queryFn: () => fetchCohort({ data: id }),
  });
}

export function useCohort(id: string) {
  return useQuery(cohortQueryOptions(id));
}

export function cohortMembersQueryOptions(id: string) {
  return queryOptions({
    queryKey: ["cohorts", id, "members"],
    queryFn: () => fetchCohortMembers({ data: id }),
  });
}

export function useCohortMembers(id: string) {
  return useQuery(cohortMembersQueryOptions(id));
}

/// Manages a cohort's conversation as local state rather than a plain
/// react-query cache — the access pattern (load newest page, page older
/// history upward, poll for newer arrivals, append on send) is inherently
/// bidirectional, and a naive "refetch the whole list on an interval"
/// approach both re-downloads history it already has and resets whatever
/// scroll position/page the caller had built up. Polling only ever asks
/// for messages *after* the newest one already held, so it can only ever
/// append, never reorder or replace what's rendered.
interface ConversationState {
  messages: CohortMessage[];
  hasMore: boolean;
  initialLoading: boolean;
  loadingOlder: boolean;
}

const INITIAL_CONVERSATION_STATE: ConversationState = {
  messages: [],
  hasMore: false,
  initialLoading: true,
  loadingOlder: false,
};

export function useCohortConversation(cohortId: string) {
  const [state, setState] = useState<ConversationState>(INITIAL_CONVERSATION_STATE);
  const latestCreatedAtRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    latestCreatedAtRef.current = state.messages.at(-1)?.createdAt;
  }, [state.messages]);

  // Callers key <CohortChat> on cohortId so this hook remounts (and this
  // effect re-runs against a fresh INITIAL_CONVERSATION_STATE) whenever the
  // cohort changes, rather than needing a synchronous reset here.
  useEffect(() => {
    let cancelled = false;
    void fetchCohortMessages({ data: { id: cohortId, limit: MESSAGE_PAGE_SIZE } }).then((page) => {
      if (cancelled) return;
      setState({
        messages: page.messages,
        hasMore: page.hasMore,
        initialLoading: false,
        loadingOlder: false,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [cohortId]);

  useEffect(() => {
    const interval = setInterval(() => {
      const after = latestCreatedAtRef.current;
      if (!after) return;
      void fetchCohortMessages({
        data: { id: cohortId, after, limit: MESSAGE_PAGE_SIZE },
      }).then((page) => {
        if (page.messages.length === 0) return;
        setState((current) => ({
          ...current,
          messages: [...current.messages, ...page.messages],
        }));
      });
    }, POLL_INTERVAL_MS);
    return () => {
      clearInterval(interval);
    };
  }, [cohortId]);

  async function loadOlder() {
    if (!state.hasMore || state.loadingOlder || state.messages.length === 0) return;
    const oldest = state.messages[0]?.createdAt;
    setState((current) => ({ ...current, loadingOlder: true }));
    const page = await fetchCohortMessages({
      data: { id: cohortId, before: oldest, limit: MESSAGE_PAGE_SIZE },
    });
    setState((current) => ({
      messages: [...page.messages, ...current.messages],
      hasMore: page.hasMore,
      initialLoading: false,
      loadingOlder: false,
    }));
  }

  function appendSent(message: CohortMessage) {
    setState((current) => ({ ...current, messages: [...current.messages, message] }));
  }

  return { ...state, loadOlder, appendSent };
}

function useInvalidateCohorts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["cohorts"] });
}

export function useCreateCohort() {
  const invalidate = useInvalidateCohorts();
  return useMutation({
    mutationFn: (input: CreateCohortRequest) => createCohort({ data: input }),
    onSuccess: invalidate,
  });
}

export function useUpdateCohort() {
  const invalidate = useInvalidateCohorts();
  return useMutation({
    mutationFn: (input: { id: string } & UpdateCohortRequest) => updateCohort({ data: input }),
    onSuccess: invalidate,
  });
}

export function useDeleteCohort() {
  const invalidate = useInvalidateCohorts();
  return useMutation({
    mutationFn: (id: string) => deleteCohort({ data: id }),
    onSuccess: invalidate,
  });
}

function useInvalidateCohortMembers(cohortId: string) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["cohorts", cohortId, "members"] });
    void queryClient.invalidateQueries({ queryKey: ["cohorts"] });
  };
}

export function useAddCohortMember(cohortId: string) {
  const invalidate = useInvalidateCohortMembers(cohortId);
  return useMutation({
    mutationFn: (input: AddCohortMemberRequest) =>
      addCohortMember({ data: { id: cohortId, ...input } }),
    onSuccess: invalidate,
  });
}

export function useUpdateCohortMemberRole(cohortId: string) {
  const invalidate = useInvalidateCohortMembers(cohortId);
  return useMutation({
    mutationFn: (input: { userId: string } & UpdateCohortMemberRoleRequest) =>
      updateCohortMemberRole({ data: { id: cohortId, ...input } }),
    onSuccess: invalidate,
  });
}

export function useRemoveCohortMember(cohortId: string) {
  const invalidate = useInvalidateCohortMembers(cohortId);
  return useMutation({
    mutationFn: (userId: string) => removeCohortMember({ data: { id: cohortId, userId } }),
    onSuccess: invalidate,
  });
}

export function useSendCohortMessage(cohortId: string) {
  return useMutation({
    mutationFn: (input: SendCohortMessageRequest) =>
      sendCohortMessage({ data: { id: cohortId, ...input } }),
  });
}
