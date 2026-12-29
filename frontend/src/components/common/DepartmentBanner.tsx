import { GraduationCap, ArrowRightCircle, Sparkles } from 'lucide-react';
import { useDepartment } from '../../contexts/DepartmentContext';

interface DepartmentBannerProps {
  sectionName?: 'placements' | 'opportunities' | 'dashboard';
}

export function DepartmentBanner({ sectionName = 'dashboard' }: DepartmentBannerProps) {
  const { currentDepartment, openDeptModal } = useDepartment();

  const subTexts = {
    dashboard: 'Opportunities and placement roadmap are tailored for your branch.',
    placements: 'Recruiting companies, 5-round roadmap, and core technical drills are filtered for your branch.',
    opportunities: 'Displaying verified internships, hackathons, and workshops recommended for your branch.',
  };

  return (
    <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 rounded-2xl p-4 sm:p-5 text-white border border-emerald-700/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="p-2.5 bg-emerald-700/80 rounded-xl border border-emerald-500/40 shrink-0 shadow-xs">
          <GraduationCap className="h-5 w-5 text-emerald-200" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
              Enrolled Department
            </span>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/30 text-emerald-100 border border-emerald-400/40">
              {currentDepartment?.code}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight truncate mt-0.5">
            {currentDepartment?.name}
          </h3>
          <p className="text-xs text-emerald-200/85 mt-0.5 font-normal leading-relaxed">
            {subTexts[sectionName]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
        <button
          type="button"
          onClick={openDeptModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 active:bg-white/30 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer shadow-xs"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
          <span>Change Branch</span>
          <ArrowRightCircle className="h-3.5 w-3.5 ml-0.5" />
        </button>
      </div>
    </div>
  );
}
