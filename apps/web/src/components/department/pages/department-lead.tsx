'use client';
import type {
  CreateDepartmentDto,
  ChangeDepartmentNameDto
} from '@repo/types';
import {} from 'lucide-react'
import { useState } from 'react';
import { getDepartment, renameDepartment,createDepartment  } from '@/api/department/department.client';
export default function DepartmentLeadPage() {

    const [createDepartmentData, setCreateDepartmentData] = useState<CreateDepartmentDto>(
        {
            name: '',
        }
    );

    const [renameDepartmentData, setRenameDepartmentData] = useState<ChangeDepartmentNameDto>(
        {
            departmentId: '',
            newName: '',
        }
    );

    const handleRenameDepartment = async () => {
        try {
            const response = await renameDepartment(renameDepartmentData);
            console.log('Department renamed:', response);
        } catch (error) {
            console.error('Error renaming department:', error);
        }
    };
    
    const handleCreateDepartment = async () => {
        try {
            const response = await createDepartment(createDepartmentData);
            console.log('Department created:', response);
        } catch (error) {
            console.error('Error creating department:', error);
        }
    };
    return (
        <div>
            <h1>Department Lead</h1>
        </div>
    )
}