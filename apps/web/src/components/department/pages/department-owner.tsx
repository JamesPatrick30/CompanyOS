'use client';

import { useCallback, useEffect, useState } from 'react';
import type {
  CreateDepartmentDto,
  ChangeDepartmentNameDto,
  GetDepartmentResponse,
} from '@repo/types';

import {
  createDepartment,
  getDepartment,
  renameDepartment,
} from '@/api/department/department.client';

import { DepartmentHeader } from '@/components/department/department-header';
import { DepartmentGrid } from '@/components/department/department-grid';
import { DepartmentFormDialog } from '@/components/department/department-form-dialog';
import { DepartmentEmptyState } from '@/components/department/department-empty-state';

type DialogMode = 'create' | 'rename';

export default function DepartmentOwnerPage() {
  const [departments, setDepartments] = useState<GetDepartmentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  // ...rest unchanged
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>('create');
  const [selectedDepartment, setSelectedDepartment] =
    useState<GetDepartmentResponse | null>(null);

  const fetchDepartments = useCallback(async () => {
    setError(null);

    try {
      const data = await getDepartment();
      setDepartments(data);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
      setError('Unable to load departments. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDepartments();
  }, [fetchDepartments]);

  const openCreateDialog = () => {
    setSelectedDepartment(null);
    setDialogMode('create');
    setDialogOpen(true);
  };

  const openRenameDialog = (department: GetDepartmentResponse) => {
    setSelectedDepartment(department);
    setDialogMode('rename');
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (submitting) return;

    setDialogOpen(false);
    setSelectedDepartment(null);
  };

  const handleSubmit = async (name: string) => {
    setSubmitting(true);
    setError(null);

    try {
      if (dialogMode === 'create') {
        const payload: CreateDepartmentDto = { name };

        await createDepartment(payload);
      } else {
        if (!selectedDepartment) return;

        const payload: ChangeDepartmentNameDto = {
          departmentId: selectedDepartment.id,
          newName: name,
        };

        await renameDepartment(payload);
      }

      await fetchDepartments();

      setDialogOpen(false);
      setSelectedDepartment(null);
    } catch (err) {
      console.error('Department operation failed:', err);
      setError(
        dialogMode === 'create'
          ? 'Unable to create department. Please try again.'
          : 'Unable to rename department. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10">
      <DepartmentHeader
        count={departments.length}
        onCreate={openCreateDialog}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg border border-[var(--destructive)] bg-[var(--destructive-background)] p-4 text-sm text-[var(--destructive)]"
        >
          <span>{error}</span>

          <button
            onClick={() => void fetchDepartments()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--muted)]"
            />
          ))}
        </div>
      ) : departments.length === 0 ? (
        <DepartmentEmptyState onCreate={openCreateDialog} />
      ) : (
        <DepartmentGrid
          departments={departments}
          onRename={openRenameDialog}
        />
      )}

      <DepartmentFormDialog
        open={dialogOpen}
        mode={dialogMode}
        initialName={selectedDepartment?.name ?? ''}
        submitting={submitting}
        onClose={closeDialog}
        onSubmit={handleSubmit}
      />
    </main>
  );
}
