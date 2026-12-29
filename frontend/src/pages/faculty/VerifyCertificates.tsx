import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldCheck,
  CheckSquare,
  Square,
  Clock,
  Sparkles,
} from 'lucide-react';
import { getPendingCertificates, verifyCertificate, batchVerifyCertificates } from '../../api/achievements';
import { BackButton } from '../../components/ui/BackButton';
import type { Certificate } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function VerifyCertificates() {
  usePageMeta(
    'Verify Student Certificates | Faculty | Campus360',
    'Faculty verification panel to inspect, approve, or reject student course certifications.'
  );

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Reject modal
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await getPendingCertificates();
      setCertificates(data);
      setSelectedIds([]);
    } catch {
      toast.error('Failed to load pending certificates');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectAll = () => {
    if (selectedIds.length === certificates.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(certificates.map((c) => c.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBatchVerify = async () => {
    if (selectedIds.length === 0) return;
    setIsProcessing(true);
    try {
      await batchVerifyCertificates(selectedIds, 'verified');
      toast.success(`Successfully verified ${selectedIds.length} certificates!`);
      loadData();
    } catch {
      toast.error('Batch verification failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSingleVerify = async (id: string) => {
    try {
      await verifyCertificate(id, 'verified');
      toast.success('Certificate verified and added to student skill passport!');
      loadData();
    } catch {
      toast.error('Verification failed');
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId) return;
    try {
      await verifyCertificate(rejectingId, 'rejected', rejectionReason);
      toast.success('Certificate marked as rejected');
      setRejectingId(null);
      setRejectionReason('');
      loadData();
    } catch {
      toast.error('Failed to reject certificate');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <BackButton fallback="/faculty" label="Back to Dashboard" className="mb-3" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Faculty Batch Verification Desk
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review student achievement evidence in batches to reduce faculty coordination workload.
          </p>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              {selectedIds.length} selected
            </span>
            <button
              onClick={handleBatchVerify}
              disabled={isProcessing}
              className="px-5 py-2.5 rounded-xl font-bold text-sm bg-emerald-700 text-white hover:bg-emerald-800 shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Verify Selected ({selectedIds.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Coordinator pre-screen banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 flex items-center justify-between text-xs text-emerald-950">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
          <span>Batch Action Workflow: Approved records immediately update student ATS resume and public profile.</span>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : certificates.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">All submissions verified!</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
            There are no pending certificate verification requests at this moment.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Table Header Controls */}
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
            <button
              onClick={handleSelectAll}
              className="flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-emerald-700"
            >
              {selectedIds.length === certificates.length ? (
                <CheckSquare className="h-4 w-4 text-emerald-600" />
              ) : (
                <Square className="h-4 w-4 text-gray-400" />
              )}
              <span>Select All ({certificates.length})</span>
            </button>

            <span className="text-xs font-semibold text-gray-500">
              {certificates.length} pending review
            </span>
          </div>

          {/* List Rows */}
          <div className="divide-y divide-gray-100">
            {certificates.map((cert) => {
              const isSelected = selectedIds.includes(cert.id);
              return (
                <div
                  key={cert.id}
                  className={`p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                    isSelected ? 'bg-emerald-50/40' : 'hover:bg-gray-50/60'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleSelect(cert.id)}
                      className="mt-1 text-gray-400 hover:text-emerald-600"
                    >
                      {isSelected ? (
                        <CheckSquare className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Square className="h-5 w-5" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-gray-900">{cert.title}</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                          Pending
                        </span>
                      </div>
                      <p className="text-xs text-emerald-800 font-semibold">{cert.issuer}</p>
                      <p className="text-xs text-gray-400">
                        Student: {cert.student_name || cert.student_id} • Uploaded on{' '}
                        {cert.uploaded_at ? new Date(cert.uploaded_at).toLocaleDateString() : 'Recent'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-center">
                    {cert.certificate_url && (
                      <a
                        href={cert.certificate_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 flex items-center gap-1"
                      >
                        <span>Evidence URL</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      onClick={() => handleSingleVerify(cert.id)}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 flex items-center gap-1 shadow-sm cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => setRejectingId(cert.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-gray-900">Reject Certificate Evidence</h3>
            <p className="text-xs text-gray-500">
              Provide feedback to the student (e.g. Broken link, invalid issuer badge, or name mismatch).
            </p>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Verification URL returns 404. Please upload official Credly badge or PDF."
                className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingId(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

