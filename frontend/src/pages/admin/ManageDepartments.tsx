import { useState, useEffect } from 'react';
import { Building2, Plus, CheckCircle2 } from 'lucide-react';
import { getDepartments, createDepartment } from '../../api/admin';
import { BackButton } from '../../components/ui/BackButton';
import type { Department } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function ManageDepartments() {
  usePageMeta(
    'Academic Departments & Branches | Admin | Campus360',
    'Manage college branches, departments, and academic programs on Campus360.'
  );

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await getDepartments();
      setDepartments(data);
    } catch {
      toast.error('Failed to load departments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) {
      toast.error('Department name and code are required');
      return;
    }
    setIsSubmitting(true);
    try {
      await createDepartment({ name, code });
      toast.success('Department created');
      setName('');
      setCode('');
      loadData();
    } catch {
      toast.error('Failed to create department');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <BackButton fallback="/admin" label="Back to Dashboard" className="mb-3" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          College Academic Departments
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Configure academic departments and branches participating in Campus360 pilot.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form to add department */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-emerald-600" />
            <span>Add Department</span>
          </h3>
          <form onSubmit={handleCreate} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Department Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mechanical Engineering"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Code / Acronym *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. MECH"
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-xl font-bold text-sm bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition-all shadow-sm"
            >
              {isSubmitting ? 'Adding...' : 'Create Department'}
            </button>
          </form>
        </div>

        {/* List of departments */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-emerald-600" />
            <span>Active Departments ({departments.length})</span>
          </h3>

          {isLoading ? (
            <div className="py-12 text-center">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-emerald-500 border-t-transparent" />
            </div>
          ) : (
            <div className="space-y-2.5">
              {departments.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{d.name}</h4>
                    <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Code: {d.code}
                    </span>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

