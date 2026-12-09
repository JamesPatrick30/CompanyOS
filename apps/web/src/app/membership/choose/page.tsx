
'use client';

import type { ChooseMembership } from '@repo/types';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getMemberships, chooseMembership } from '@/api/membership/membership';

const statusStyles = {
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  INACTIVE: 'bg-gray-100 text-gray-600',
  PENDING: 'bg-amber-50 text-amber-700',
  SUSPENDED: 'bg-red-50 text-red-700',
  TERMINATED: 'bg-gray-100 text-gray-500',
};

export default function ChooseMembershipPage() {
  const router = useRouter();

  const [memberships, setMemberships] =
    useState<ChooseMembership[]>([]);

  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMemberships = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getMemberships();
      setMemberships(result);
    } catch {
      setError('Unable to load your workspaces. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMemberships();
  }, [fetchMemberships]);

  const handleChooseMembership = async (membershipId: string) => {
    try {
      setSelectedId(membershipId);
      setError(null);

      const response = await chooseMembership(membershipId);
      if (!response.success) {
        throw new Error(response.redirectTo);
      }
      router.replace(response.redirectTo);
    } catch {
      setError('Unable to switch workspace. Please try again.');
    } finally {
      setSelectedId(null);
    }
  };

  const activeMemberships = memberships.filter(
    (membership) => membership.status === 'ACTIVE',
  );

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <header className="mb-10">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <span className="font-bold">C</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              CompanyOS
            </span>
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Workspace selection
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back.
          </h1>

          <p className="mt-2 text-slate-500">
            Choose a workspace to continue where you left off.
          </p>
        </header>

        {/* Membership list */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Your workspaces
            </h2>

            <span className="text-sm text-slate-400">
              {activeMemberships.length} available
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
              <p className="text-sm text-slate-500">
                Loading your workspaces...
              </p>
            </div>
          ) : error && memberships.length === 0 ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={fetchMemberships}
                className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : memberships.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <span className="text-2xl">🏢</span>
              </div>

              <h3 className="font-semibold text-slate-900">
                No workspaces yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Create an organization or wait for an invitation.
              </p>

              <button
                onClick={() => router.push('/onboard')}
                className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Create workspace
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {memberships.map((item) => {
                const isActive = item.status === 'ACTIVE';
                const isSelected = selectedId === item.membershipId;

                return (
                  <article
                    key={item.membershipId}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <span className="text-lg font-bold">
                            {/* Replace with organization name initial */}
                            {item.organizationName.charAt(0).toUpperCase()}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-semibold text-slate-900">
                            Organization
                          </h3>

                          <p className="mt-1 text-xs text-slate-400">
                            {item.organizationName}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                              {item.role}
                            </span>

                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[item.status]}`}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        disabled={!isActive || selectedId !== null}
                        onClick={() =>
                          handleChooseMembership(item.membershipId)
                        }
                        className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isSelected
                          ? 'Switching...'
                          : 'Continue →'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {error && memberships.length > 0 && (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          )}
        </section>

        <footer className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          CompanyOS · Your workspace, your organization.
        </footer>
      </div>
    </main>
  );
}
