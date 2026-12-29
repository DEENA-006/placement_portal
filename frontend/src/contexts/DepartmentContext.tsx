import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Department } from '../types';
import { getDepartments, getMyProfile, updateProfile } from '../api/students';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

export const FALLBACK_DEPARTMENTS: Department[] = [
  { id: '26bc2642-f4c8-4d01-ae68-b28312133294', code: 'CSE', name: 'Computer Science & Engineering' },
  { id: '577e1bdd-6503-4957-ab7b-6d4795176c7d', code: 'IT', name: 'Information Technology' },
  { id: '1edee5a2-bc3e-47b1-b423-d7f952ef0ea2', code: 'AIDS', name: 'Artificial Intelligence & Data Science' },
  { id: '408715a6-2730-48ed-856d-fc90b99df973', code: 'ECE', name: 'Electronics & Communication' },
  { id: '822d609f-a0e2-4638-9a06-c5ac9439cf40', code: 'MECH', name: 'Mechanical Engineering' },
  { id: '44da72e8-f77d-479a-908c-fd9cc570bff5', code: 'EEE', name: 'Electrical & Electronics Engineering' },
  { id: '914a414d-f0e7-4d90-bc9a-d01f576f08d2', code: 'CIVIL', name: 'Civil Engineering' },
];

interface DepartmentContextType {
  currentDepartment: Department | null;
  departments: Department[];
  selectDepartment: (dept: Department) => Promise<void>;
  isDeptModalOpen: boolean;
  openDeptModal: () => void;
  closeDeptModal: () => void;
  isLoading: boolean;
}

const DepartmentContext = createContext<DepartmentContextType | undefined>(undefined);

export function DepartmentProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [departments, setDepartments] = useState<Department[]>(FALLBACK_DEPARTMENTS);
  const [currentDepartment, setCurrentDepartment] = useState<Department | null>(null);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load departments and student's current department
  useEffect(() => {
    let isMounted = true;

    async function initDepartment() {
      try {
        setIsLoading(true);

        // 1. Fetch available departments from backend
        let deptList = FALLBACK_DEPARTMENTS;
        try {
          const fetched = await getDepartments();
          if (Array.isArray(fetched) && fetched.length > 0) {
            deptList = fetched;
            if (isMounted) setDepartments(fetched);
          }
        } catch {
          // Use fallback list
        }

        // 2. Determine initial department for student
        if (user && user.role === 'student') {
          // Check profile first
          let profileDeptId: string | undefined;
          let profileDeptCode: string | undefined;
          try {
            const profile = await getMyProfile();
            profileDeptId = profile.department_id;
            profileDeptCode = profile.department_code;
          } catch {
            // Profile fetch optional
          }

          // Match from fetched list
          let matched: Department | undefined;
          if (profileDeptId) {
            matched = deptList.find((d) => d.id === profileDeptId);
          }
          if (!matched && profileDeptCode) {
            matched = deptList.find((d) => d.code.toUpperCase() === profileDeptCode?.toUpperCase());
          }

          // Fallback to localStorage if profile didn't have it
          if (!matched) {
            try {
              const saved = localStorage.getItem('campus360_student_department');
              if (saved) {
                const parsed = JSON.parse(saved);
                matched = deptList.find((d) => d.id === parsed.id || d.code === parsed.code);
              }
            } catch {
              // Ignore local parse error
            }
          }

          if (isMounted) {
            if (matched) {
              setCurrentDepartment(matched);
            } else {
              // Default to CSE if not set, and prompt modal
              const defaultDept = deptList.find((d) => d.code === 'CSE') || deptList[0];
              setCurrentDepartment(defaultDept);
              // Prompt student to confirm or choose department if first time
              const hasPrompted = sessionStorage.getItem('campus360_dept_prompted');
              if (!hasPrompted) {
                setIsDeptModalOpen(true);
                sessionStorage.setItem('campus360_dept_prompted', 'true');
              }
            }
          }
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    initDepartment();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // Set / Change Department
  const selectDepartment = async (dept: Department) => {
    setCurrentDepartment(dept);
    try {
      localStorage.setItem('campus360_student_department', JSON.stringify(dept));
      if (user && user.role === 'student') {
        await updateProfile({ department_id: dept.id }).catch(() => null);
      }
      toast.success(`Department set to ${dept.name} (${dept.code})! All placement drills and opportunities are now tailored for you.`, {
        icon: '🎓',
        duration: 3500,
      });
    } catch {
      // Storage fallback handled
    }
    setIsDeptModalOpen(false);
  };

  return (
    <DepartmentContext.Provider
      value={{
        currentDepartment: currentDepartment || departments[0] || FALLBACK_DEPARTMENTS[0],
        departments,
        selectDepartment,
        isDeptModalOpen,
        openDeptModal: () => setIsDeptModalOpen(true),
        closeDeptModal: () => setIsDeptModalOpen(false),
        isLoading,
      }}
    >
      {children}
    </DepartmentContext.Provider>
  );
}

export function useDepartment() {
  const context = useContext(DepartmentContext);
  if (!context) {
    throw new Error('useDepartment must be used within a DepartmentProvider');
  }
  return context;
}
