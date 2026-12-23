'use client';
import { getProjects } from "@/api/projects/projects.client";
import { useEffect, useState } from "react";
import { GetProjectsResponse } from "@repo/types";
export default function ProjectsMemberPage() {
    const [projects, setProjects] = useState<GetProjectsResponse[]>([]);

    useEffect(() => {
        async function fetchProjects() {
            const projectsData = await getProjects();
            console.log('Fetched projects:', projectsData);
            setProjects(projectsData);
        }
        fetchProjects();
    }, []);
    return (
        <main>
            <h1>Projects Member</h1>
            <ul>
                {projects.map((project) => (
                    <li key={project.id}>
                        <h2>{project.name}</h2>
                        <p>{project.description}</p>
                        <p>Status: {project.status}</p>
                        <p>Visibility: {project.visibility}</p>
                        <p>Start Date: {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'}</p>
                        <p>Due Date: {project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'N/A'}</p>
                        <p>Department: {project.department.name}</p>
                        <h3>Tasks:</h3>
                        <ul>
                            {project.tasks.map((task) => (
                                <li key={task.id}>
                                    <p>{task.title}</p>
                                    <p>Priority: {task.priority}</p>
                                    <p>Status: {task.status}</p>
                                    <p>Due Date: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</p>
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>
        </main>
    );
}