import { useState, useEffect } from 'react';
import { Award, Plus, CheckCircle2, Clock, XCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import { getMyCertificates, uploadCertificate } from '../../api/achievements';
import { BackButton } from '../../components/ui/BackButton';
import type { Certificate } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function CertificatesPage() {
  usePageMeta(
    'Verified Certificates & Credentials | Campus360',
    'Upload course completion certificates, hackathon credentials, and track faculty verification status.'
  );

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [certUrl, setCertUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const loadCertificates = async () => {
    setIsLoading(true);
    try {
      const data = await getMyCertificates();
      setCertificates(data);
    } catch {
      toast.error('Failed to load certificates');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !issuer) {
      toast.error('Certificate title and issuer are required');
      return;
    }
    setIsUploading(true);
    try {
      await uploadCertificate({
        title,
        issuer,
        certificate_url: certUrl,
      });
      toast.success('Certificate submitted for faculty verification!');
      setShowUploadModal(false);
      setTitle('');
      setIssuer('');
      setCertUrl('');
      loadCertificates();
    } catch {
      toast.error('Failed to submit certificate');
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Faculty Verified
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <XCircle className="h-3.5 w-3.5 text-red-600" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="h-3.5 w-3.5 text-amber-600" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/dashboard" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Verified Skill Passport & Certificates
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Proof of authentic learning. Verified certificates reflect directly on your public portfolio and ATS resume.
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Upload Certificate</span>
        </button>
      </div>

      {/* Verification Legend */}
      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-4 text-xs text-emerald-950">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <span>Three-Tier Verification: Self-Reported → Issuer Endpoints → Official Faculty Batch Verification</span>
        </div>
        <span className="text-emerald-700 font-semibold">Strict Anti-Fraud Protection</span>
      </div>

      {/* Certificates List */}
      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : certificates.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <Award className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No certificates uploaded yet</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            Upload course certificates, workshop credentials, or Credly badges to get verified by faculty.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between hover:border-emerald-300 hover:shadow-md transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  {getStatusBadge(cert.verification_status)}
                  <span className="text-xs text-gray-400">
                    {cert.uploaded_at ? new Date(cert.uploaded_at).toLocaleDateString() : ''}
                  </span>
                </div>

                <h3 className="text-base font-bold text-gray-900 leading-snug">{cert.title}</h3>
                <p className="text-xs font-semibold text-emerald-800">{cert.issuer}</p>

                {cert.rejection_reason && (
                  <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                    Reason: {cert.rejection_reason}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between text-xs">
                {cert.certificate_url ? (
                  <a
                    href={cert.certificate_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                  >
                    <span>Verification Link</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-gray-400 italic">No verification URL</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-gray-100 space-y-4">
            <h3 className="text-xl font-bold text-gray-900">Upload Certificate for Verification</h3>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Certificate Name / Course Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Issuing Organization / Platform *
                </label>
                <input
                  type="text"
                  required
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="e.g. Coursera, NPTEL, Amazon Web Services, Google"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Verification URL / Credly Badge Link
                </label>
                <input
                  type="url"
                  value={certUrl}
                  onChange={(e) => setCertUrl(e.target.value)}
                  placeholder="https://coursera.org/verify/... or Credly link"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[11px] text-gray-400">
                  Providing an official verification link speeds up faculty verification.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                >
                  {isUploading ? 'Submitting...' : 'Submit to Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

