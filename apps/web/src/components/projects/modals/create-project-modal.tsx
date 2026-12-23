
'use client';

import { useState } from 'react';
import { createProject } from '@/api/projects/projects.client';
import { CreateProjectRequest, GetDepartmentResponse } from '@repo/types';
import {
  CalendarDays,
  FolderKanban,
  Globe,
  Lock,
  Loader2,
  X,
  AlertCircle,
} from 'lucide-react';

enum Visibility {
  ORGANIZATION = 'ORGANIZATION',
  PRIVATE = 'PRIVATE',
}

interface CreateProjectModalProps {
  departmentId?: string;
  departments?: GetDepartmentResponse[];
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CreateProjectModal({
  departmentId,
  departments,
  onClose,
  onSuccess,
}: CreateProjectModalProps) {
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [visibility, setVisibility] = useState<Visibility>(
    Visibility.ORGANIZATION
  );

  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');

    const effectiveDepartmentId = departmentId || selectedDepartmentId;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreateProject = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError('');

    const name = projectName.trim();

    if (!name) {
      setError('Project name is required.');
      return;
    }

    if (startDate && dueDate && dueDate < startDate) {
      setError('Due date cannot be earlier than the start date.');
      return;
    }

    if (!effectiveDepartmentId) {
        setError('Please select a department.');
        return;
    }

    const payload: CreateProjectRequest = {
      name: projectName.trim(),
      description: description.trim(),

      startDate: startDate
        ? new Date(`${startDate}T00:00:00.000Z`)
        : undefined,

      dueDate: dueDate
        ? new Date(`${dueDate}T00:00:00.000Z`)
        : undefined,

      departmentId: effectiveDepartmentId,
      visibility,
    };

    try {
      setLoading(true);

      await createProject(payload);

      onSuccess?.();
      onClose();
    } catch (err) {
      console.error('Failed to create project:', err);
      setError('Unable to create project. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl">

        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FolderKanban size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold tracking-tight text-gray-900">
                Create a project
              </h2>
              <p className="mt-0.5 text-sm text-gray-500">
                Organize work and bring your team together.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={19} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleCreateProject}>
          <div className="max-h-[65vh] space-y-6 overflow-y-auto px-6 py-6">

            {/* Project Information */}
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Project name <span className="text-red-500">*</span>
                </label>

                <input
                  autoFocus
                  required
                  maxLength={100}
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Website Redesign"
                  className={inputClass}
                />

                <p className="mt-1.5 text-xs text-gray-400">
                  Choose a clear name your team will recognize.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  maxLength={1000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this project about?"
                  className={`${inputClass} resize-none`}
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {description.length}/1000
                </p>
              </div>
            </div>

            {/* Schedule */}
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Project timeline
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Set an optional start and target completion date.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <CalendarDays size={15} className="text-gray-400" />
                    Start date
                  </label>

                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    max={dueDate || undefined}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                    <CalendarDays size={15} className="text-gray-400" />
                    Due date
                  </label>

                  <input
                    type="date"
                    value={dueDate}
                    min={startDate || undefined}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Visibility */}
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Project visibility
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Control who can access this project.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <button
                  type="button"
                  onClick={() =>
                    setVisibility(Visibility.ORGANIZATION)
                  }
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    visibility === Visibility.ORGANIZATION
                      ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/10'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Globe
                    size={19}
                    className={
                      visibility === Visibility.ORGANIZATION
                        ? 'text-blue-600'
                        : 'text-gray-400'
                    }
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Organization
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                      Accessible to authorized organization members.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVisibility(Visibility.PRIVATE)
                  }
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    visibility === Visibility.PRIVATE
                      ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/10'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <Lock
                    size={19}
                    className={
                      visibility === Visibility.PRIVATE
                        ? 'text-blue-600'
                        : 'text-gray-400'
                    }
                  />

                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Private
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">
                      Accessible only to permitted project members.
                    </p>
                  </div>
                </button>

              </div>
            </div>
            {departments && (
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                    Department
                    </label>

                    <select
                    required
                    value={selectedDepartmentId}
                    onChange={(e) => setSelectedDepartmentId(e.target.value)}
                    className={inputClass}
                    >
                    <option value="">Select a department</option>

                    {departments.map((department) => (
                        <option key={department.id} value={department.id}>
                        {department.name}
                        </option>
                    ))}
                    </select>
                </div>
                )}

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
              >
                <AlertCircle size={17} />
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-gray-100 bg-gray-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-200/70 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !projectName.trim()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && (
                <Loader2 size={16} className="animate-spin" />
              )}
              {loading ? 'Creating...' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
