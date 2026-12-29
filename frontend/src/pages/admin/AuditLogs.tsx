import { useState, useEffect } from 'react';
import { ScrollText, ShieldAlert, Clock, User } from 'lucide-react';
import { getAuditLogs } from '../../api/admin';
import { BackButton } from '../../components/ui/BackButton';
import type { AuditLog } from '../../types';
import { usePageMeta } from '../../components/common/PageMeta';
import toast from 'react-hot-toast';

export function AuditLogs() {
  usePageMeta(
    'Security Audit Trail & Logs | Admin | Campus360',
    'Immutable logging of privileged operations, certificate verifications, and user account status updates.'
  );

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAuditLogs({ limit: 50 })
      .then((res) => setLogs(res.items || []))
      .catch(() => toast.error('Failed to load audit logs'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <BackButton fallback="/admin" label="Back to Dashboard" className="mb-3" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          System Security & Audit Trail
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Immutable logging of privileged operations, certificate verifications, and user account status updates.
        </p>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-emerald-500 border-t-transparent" />
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center">
          <ScrollText className="h-10 w-10 text-emerald-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No audit entries recorded</h3>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="divide-y divide-gray-100 text-xs">
            {logs.map((log) => (
              <div key={log.id} className="p-4 hover:bg-gray-50 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm">{log.action}</span>
                    {log.entity_type && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-gray-100 text-gray-700">
                        {log.entity_type}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600">{log.details || 'System operation executed.'}</p>
                  <p className="text-emerald-700 font-semibold flex items-center gap-1">
                    <User className="h-3 w-3" /> Performed by: {log.user_name || log.user_id}
                  </p>
                </div>
                <span className="text-gray-400 whitespace-nowrap flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {log.created_at ? new Date(log.created_at).toLocaleString() : 'Recent'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

