import { X, Check, GraduationCap, Cpu, Code2, Wrench, Zap, Building, Sparkles } from 'lucide-react';
import { useDepartment } from '../../contexts/DepartmentContext';
import type { Department } from '../../types';
import { clsx } from 'clsx';

const DEPT_METADATA: Record<
  string,
  {
    icon: typeof Code2;
    tagline: string;
    focus: string;
    accentBg: string;
    accentBorder: string;
    badgeColor: string;
  }
> = {
  CSE: {
    icon: Code2,
    tagline: 'Software Architecture, Cloud & Algorithms',
    focus: 'DSA, System Design, Full-Stack, Databases, AI/ML',
    accentBg: 'bg-emerald-500/10 hover:bg-emerald-500/15',
    accentBorder: 'border-emerald-500/30 hover:border-emerald-500',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  IT: {
    icon: Code2,
    tagline: 'Cloud Networks, Enterprise SaaS & Security',
    focus: 'Cloud (AWS), Networks, Microservices, RDBMS/NoSQL',
    accentBg: 'bg-teal-500/10 hover:bg-teal-500/15',
    accentBorder: 'border-teal-500/30 hover:border-teal-500',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-300',
  },
  AIDS: {
    icon: Sparkles,
    tagline: 'Applied Machine Learning & Data Intelligence',
    focus: 'Deep Learning, NLP, Big Data, PyTorch, Predictive Models',
    accentBg: 'bg-indigo-500/10 hover:bg-indigo-500/15',
    accentBorder: 'border-indigo-500/30 hover:border-indigo-500',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
  ECE: {
    icon: Cpu,
    tagline: 'Semiconductors, VLSI & Embedded Systems',
    focus: 'Digital Electronics, Verilog, Microcontrollers, ARM, IoT',
    accentBg: 'bg-blue-500/10 hover:bg-blue-500/15',
    accentBorder: 'border-blue-500/30 hover:border-blue-500',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  MECH: {
    icon: Wrench,
    tagline: 'Automotive, Thermal, Robotics & CAD/CAM',
    focus: 'Thermodynamics, SOM, Fluid Dynamics, EV, SolidWorks, FEA',
    accentBg: 'bg-amber-500/10 hover:bg-amber-500/15',
    accentBorder: 'border-amber-500/30 hover:border-amber-500',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  EEE: {
    icon: Zap,
    tagline: 'Smart Grid, Power Systems & Renewable Energy',
    focus: 'Electrical Machines, Power Electronics, EV Drives, Control',
    accentBg: 'bg-yellow-500/10 hover:bg-yellow-500/15',
    accentBorder: 'border-yellow-500/30 hover:border-yellow-500',
    badgeColor: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  },
  CIVIL: {
    icon: Building,
    tagline: 'Structural Engineering, BIM & Smart Infrastructure',
    focus: 'Structural Analysis, RCC, Surveying, Geotech, BIM, Civil 3D',
    accentBg: 'bg-stone-500/10 hover:bg-stone-500/15',
    accentBorder: 'border-stone-500/30 hover:border-stone-500',
    badgeColor: 'bg-stone-100 text-stone-800 border-stone-300',
  },
};

export function DepartmentModal() {
  const { currentDepartment, departments, selectDepartment, isDeptModalOpen, closeDeptModal } =
    useDepartment();

  if (!isDeptModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-900 to-teal-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-700/80 rounded-2xl border border-emerald-600/50 shadow-xs">
              <GraduationCap className="h-6 w-6 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Select Your Engineering Department</h2>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                Placements, technical round questions, and recommended opportunities will adapt to your branch.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDeptModal}
            className="p-2 rounded-xl text-emerald-300 hover:text-white hover:bg-emerald-800/60 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Department Options Grid */}
        <div className="p-6 overflow-y-auto space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Choose your academic stream:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {departments.map((dept: Department) => {
              const meta = DEPT_METADATA[dept.code.toUpperCase()] || {
                icon: GraduationCap,
                tagline: 'Engineering Specialization',
                focus: 'Core Engineering Fundamentals',
                accentBg: 'bg-emerald-50 hover:bg-emerald-100/70',
                accentBorder: 'border-emerald-200 hover:border-emerald-400',
                badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
              };
              const Icon = meta.icon;
              const isSelected = currentDepartment?.id === dept.id || currentDepartment?.code === dept.code;

              return (
                <button
                  key={dept.id || dept.code}
                  type="button"
                  onClick={() => selectDepartment(dept)}
                  className={clsx(
                    'flex flex-col text-left p-4 rounded-2xl border-2 transition-all duration-150 cursor-pointer relative group',
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-gray-200 hover:border-emerald-400 bg-white hover:shadow-xs'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={clsx(
                          'p-2 rounded-xl border',
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200 group-hover:bg-emerald-100'
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-extrabold text-sm text-gray-900 block leading-snug">
                          {dept.name}
                        </span>
                        <span
                          className={clsx(
                            'inline-block px-2 py-0.5 mt-1 rounded text-[10px] font-bold border uppercase',
                            meta.badgeColor
                          )}
                        >
                          {dept.code}
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="p-1 rounded-full bg-emerald-600 text-white shadow-xs">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-600 font-medium mt-3 leading-relaxed">
                    {meta.tagline}
                  </p>

                  <div className="mt-2 pt-2 border-t border-gray-100 text-[11px] text-gray-500 truncate">
                    <span className="font-semibold text-gray-700">Focus:</span> {meta.focus}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between shrink-0">
          <div className="text-xs text-gray-500">
            Currently Selected: <strong className="text-emerald-800">{currentDepartment?.name}</strong>
          </div>
          <button
            type="button"
            onClick={closeDeptModal}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Confirm & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
