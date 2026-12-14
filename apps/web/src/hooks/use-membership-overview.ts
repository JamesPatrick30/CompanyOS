"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Invitation, MembershipOverviewResponse } from "@repo/types";

import { getInvitations } from "@/api/invitation/invitation.client";
import { getMembershipOverview } from "@/api/membership/membership";

export function useMembershipOverview() {
  const [overview, setOverview] = useState<MembershipOverviewResponse | null>(
    null,
  );
  const [invitations, setInvitations] = useState<Invitation[]>([]);

  const [overviewLoading, setOverviewLoading] = useState(true);
  const [invitationsLoading, setInvitationsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [invitationsError, setInvitationsError] = useState<string | null>(null);

  const requestId = useRef(0);

  const load = useCallback(async (mode: "initial" | "refresh") => {
    const id = ++requestId.current;

    if (mode === "refresh") {
      setRefreshing(true);
    } else {
      setOverviewLoading(true);
      setInvitationsLoading(true);
    }

    setOverviewError(null);
    setInvitationsError(null);

    const [overviewResult, invitationsResult] = await Promise.allSettled([
      getMembershipOverview(),
      getInvitations(),
    ]);

    // A newer request (or unmount) superseded this one.
    if (id !== requestId.current) return;

    if (overviewResult.status === "fulfilled") {
      setOverview(overviewResult.value);
    } else {
      console.error(
        "Error fetching membership overview:",
        overviewResult.reason,
      );
      setOverviewError("Unable to load membership overview.");
    }

    if (invitationsResult.status === "fulfilled") {
      setInvitations(invitationsResult.value);
    } else {
      console.error("Error fetching invitations:", invitationsResult.reason);
      setInvitationsError("Unable to load invitations.");
    }

    setOverviewLoading(false);
    setInvitationsLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    load("initial");

    return () => {
      requestId.current += 1;
    };
  }, [load]);

  const retry = useCallback(() => load("initial"), [load]);
  const refresh = useCallback(() => load("refresh"), [load]);

  return {
    overview,
    invitations,
    overviewLoading,
    invitationsLoading,
    refreshing,
    overviewError,
    invitationsError,
    retry,
    refresh,
  };
}
