'use client';
import { useState } from 'react';
import { useWorkspace } from '@/app/(workspace)/workspace-provider';
import CreateProjectModal from '@/components/projects/modals/create-project-modal';

export default function ProjectsManagerPage() {
    const { user } = useWorkspace();

    const [showModal, setShowModal] = useState(false);

    const departmentId = user?.department?.id;

    return (
        <main>
            <h1>Projects Manager</h1>
             <button
                onClick={() => setShowModal(true)}
                disabled={!departmentId}
            >
                Create Project
            </button>

            {showModal && departmentId && (
                <CreateProjectModal
                departmentId={departmentId}
                onClose={() => setShowModal(false)}
                />
            )}
        </main>
    );
}