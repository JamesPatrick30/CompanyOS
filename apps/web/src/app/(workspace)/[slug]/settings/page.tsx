
'use client';

import { useState } from 'react';
import {
  Settings,
  LogOut,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import LogoutModal from '@/components/settings/logout-modal';

export default function SettingsPage() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-6 py-8">

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Settings size={16} />
          Workspace
          <ChevronRight size={14} />
          Settings
        </div>

        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-gray-900">
          Settings
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your workspace preferences and account settings.
        </p>
      </div>

      {/* General Settings */}
      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">
            General
          </h2>
          <p className="text-sm text-gray-500">
            General workspace and application preferences.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100">

          <div className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Workspace preferences
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Workspace settings will be available soon.
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
              Coming soon
            </span>
          </div>

          <div className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-gray-900">
                Notifications
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Manage your notification preferences.
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
              Coming soon
            </span>
          </div>

        </div>
      </section>

      {/* Account Actions */}
      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">
            Account actions
          </h2>
          <p className="text-sm text-gray-500">
            Manage your current account session.
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-red-100 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-red-50 p-2 text-red-600">
              <LogOut size={19} />
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                Log out
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Sign out of your CompanyOS account on this device.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowLogoutModal(true)}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            Log out
          </button>
        </div>
      </section>

      {/* Logout Modal */}
      {showLogoutModal && (
        <LogoutModal
          onClose={() => setShowLogoutModal(false)}
        />
      )}

    </main>
  );
}
