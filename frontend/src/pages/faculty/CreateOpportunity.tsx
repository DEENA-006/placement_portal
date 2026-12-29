import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Link as LinkIcon,
  FileImage,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Building2,
  Upload,
} from 'lucide-react';
import { createOpportunity } from '../../api/opportunities';
import { BackButton } from '../../components/ui/BackButton';
import { getSkills } from '../../api/students';
import client from '../../api/client';
import type { Skill } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function CreateOpportunity() {
  usePageMeta(
    'Create Opportunity | Faculty | Campus360',
    'Post internships, hackathons, and workshops with smart brochure parsing.'
  );

  const navigate = useNavigate();
  const [skills, setSkills] = useState<Skill[]>([]);

  // AI Extraction Tool State
  const [extractMode, setExtractMode] = useState<'url' | 'poster'>('url');
  const [extractInput, setExtractInput] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('hackathon');
  const [deadline, setDeadline] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [location, setLocation] = useState('Chennai / Hybrid');
  const [isRemote, setIsRemote] = useState(false);
  const [eligibility, setEligibility] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getSkills().then(setSkills).catch(() => {});
  }, []);

  const handleAIExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!extractInput.trim()) {
      toast.error('Please provide a URL or paste text from the poster');
      return;
    }
    setIsExtracting(true);
    try {
      const res = await client.post('/admin/extract-opportunity', {
        source_type: extractMode,
        content: extractInput,
      });
      const data = res.data;
      setTitle(data.title || '');
      setOrganization(data.organization || '');
      setDescription(data.description || '');
      setCategory(data.category || 'hackathon');
      setDeadline(data.deadline || '');
      setApplicationUrl(data.application_url || '');
      setLocation(data.location || '');
      setIsRemote(data.is_remote ?? false);
      setEligibility(data.eligibility || '');

      // Match suggested skills
      if (data.suggested_skills) {
        const matchedSkillIds: string[] = [];
        for (const skName of data.suggested_skills) {
          const found = skills.find((s) => s.name.toLowerCase() === skName.toLowerCase());
          if (found) matchedSkillIds.push(found.id);
        }
        setSelectedSkills(matchedSkillIds);
      }

      toast.success('Opportunity details populated! Please review and edit before publishing.');
    } catch {
      toast.error('Auto-fill fallback applied.');
    } finally {
      setIsExtracting(false);
    }
  };

  const toggleSkill = (id: string) => {
    setSelectedSkills((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !organization) {
      toast.error('Title and Organization are required');
      return;
    }
    setIsSubmitting(true);
    try {
      await createOpportunity({
        title,
        organization,
        description,
        category,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        application_url: applicationUrl,
        location,
        is_remote: isRemote,
        eligibility,
        skill_ids: selectedSkills,
      });
      toast.success('Opportunity submitted! Pending administrator approval.');
      navigate('/faculty/opportunities');
    } catch {
      toast.error('Failed to publish opportunity');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <BackButton fallback="/faculty/opportunities" label="Back to Opportunities" className="mb-4" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Publish Opportunity
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Paste a brochure poster or internship link to auto-fill details, review, and submit for publishing.
        </p>
      </div>

      {/* Smart Extractor Widget */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-700/60 space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500/20 rounded-xl">
            <Sparkles className="h-5 w-5 text-emerald-300" />
          </div>
          <div>
            <h3 className="text-base font-bold">Smart Brochure & URL Auto-Fill</h3>
            <p className="text-xs text-emerald-200">
              Reduces manual entry. Auto-populates key fields for faculty verification.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setExtractMode('url')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              extractMode === 'url' ? 'bg-white text-emerald-950 shadow-sm' : 'bg-white/10 text-emerald-200'
            }`}
          >
            <LinkIcon className="h-3.5 w-3.5" />
            <span>Hackathon / Internship URL</span>
          </button>
          <button
            type="button"
            onClick={() => setExtractMode('poster')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              extractMode === 'poster' ? 'bg-white text-emerald-950 shadow-sm' : 'bg-white/10 text-emerald-200'
            }`}
          >
            <FileImage className="h-3.5 w-3.5" />
            <span>Poster OCR / Text Snippet</span>
          </button>
        </div>

        <form onSubmit={handleAIExtract} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={extractInput}
            onChange={(e) => setExtractInput(e.target.value)}
            placeholder={
              extractMode === 'url'
                ? 'https://devfolio.co/hackathons/sih-2026 or job posting link...'
                : 'Paste WhatsApp brochure announcement or OCR text...'
            }
            className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-emerald-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button
            type="submit"
            disabled={isExtracting}
            className="px-6 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isExtracting ? (
              <span>Extracting...</span>
            ) : (
              <>
                <span>Extract Information</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Review & Publish Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 space-y-6">
        <h2 className="text-lg font-bold text-gray-900 border-b pb-3">Review & Edit Opportunity Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Opportunity Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Smart India Hackathon 2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Organization / Host *</label>
            <input
              type="text"
              required
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="e.g. AICTE, Google, AWS, Zoho"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="internship">Internship</option>
              <option value="hackathon">Hackathon</option>
              <option value="workshop">Workshop</option>
              <option value="scholarship">Scholarship</option>
              <option value="job">Job</option>
              <option value="competition">Competition</option>
              <option value="conference">Conference</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Deadline Date</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Bangalore / Online"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Application URL</label>
          <input
            type="url"
            value={applicationUrl}
            onChange={(e) => setApplicationUrl(e.target.value)}
            placeholder="https://apply.domain.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Full details, prize pool, mentors, stages..."
            className="w-full p-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Eligibility Criteria</label>
          <input
            type="text"
            value={eligibility}
            onChange={(e) => setEligibility(e.target.value)}
            placeholder="e.g. 2nd and 3rd year engineering students, minimum CGPA 7.0"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Required / Target Technical Skills
          </label>
          <div className="max-h-36 overflow-y-auto p-2 border border-gray-200 rounded-xl flex flex-wrap gap-1.5 bg-gray-50/50">
            {skills.map((s) => {
              const isSelected = selectedSkills.includes(s.id);
              return (
                <button
                  type="button"
                  key={s.id}
                  onClick={() => toggleSkill(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-emerald-700 text-white font-bold shadow-xs'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-emerald-300'
                  }`}
                >
                  {isSelected && '✓ '}
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remote_toggle"
              checked={isRemote}
              onChange={(e) => setIsRemote(e.target.checked)}
              className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
            />
            <label htmlFor="remote_toggle" className="text-xs font-semibold text-gray-700">
              Remote / Online Opportunity
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Submitting...' : 'Submit for Approval'}
          </button>
        </div>
      </form>
    </div>
  );
}

