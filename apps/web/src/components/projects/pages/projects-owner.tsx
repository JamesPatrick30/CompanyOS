'use client';

import { useEffect, useState } from 'react';
import { getDepartment } from '@/api/department/department.client';
import { GetDepartmentResponse } from '@repo/types';
import CreateProjectModal from '@/components/projects/modals/create-project-modal';

export default function ProjectsOwnerPage() {
  const [departments, setDepartments] =
    useState<GetDepartmentResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchDepartments() {
      try {
        const data = await getDepartment();

        if (active) {
            console.log('Fetched departments:', data);
          setDepartments(data);
        }
      } catch (error) {
        console.error('Failed to fetch departments:', error);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchDepartments();

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div>Loading departments...</div>;

  return (
    <main>
      <h1>Projects Owner</h1>

      <button onClick={() => setShowModal(true)}>
        Create Project
      </button>

      {showModal && (
        <CreateProjectModal
          departments={departments}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            // Refresh projects here.
          }}
        />
      )}
    </main>
  );
}