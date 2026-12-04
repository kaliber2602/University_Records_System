import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { AuditLog, AuditLogStats } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import {
  Filter,
  Eye,
  CheckCircle2,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';

interface AuditorWorkspaceProps {
  currentTab: string;
}

export const AuditorWorkspace: React.FC<AuditorWorkspaceProps> = ({ currentTab }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditLogStats | null>(null);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [filterType, setFilterType] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [resultFilter, setResultFilter] = useState<'all' | 'SUCCESS' | 'REJECTED' | 'FAILED'>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
    fetchData();
  }, [filterType]);

  const fetchData = async () => {
    setIsLoading(true);
    await Promise.all([fetchLogs(), fetchStats()]);
    setIsLoading(false);
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/audit/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch audit stats:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const url = filterType ? `/audit/logs?event_type=${filterType}&limit=100` : '/audit/logs?limit=100';
      const res = await api.get(url);
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchLogs(), fetchStats()]);
    setIsRefreshing(false);
  };

  const getResultBadge = (result: string) => {
    switch (result) {
      case 'SUCCESS':
        return <Badge variant="success">SUCCESS</Badge>;
      case 'REJECTED':
        return <Badge variant="warning">REJECTED</Badge>;
      case 'FAILED':
        return <Badge variant="danger">FAILED</Badge>;
      default:
        return <Badge variant="neutral">{result}</Badge>;
    }
  };

  const filteredLogs = logs.filter((log) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      log.acting_username.toLowerCase().includes(q) ||
      log.target_resource.toLowerCase().includes(q) ||
      log.event_type.toLowerCase().includes(q) ||
      (log.details && JSON.stringify(log.details).toLowerCase().includes(q));
    const matchesResult = resultFilter === 'all' || log.result === resultFilter;
    return matchesSearch && matchesResult;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-surface rounded-card border border-borderDefault shadow-soft">
        <p className="text-xs text-neutral-400">Loading audit surveillance records...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* AUDIT OVERVIEW TAB */}
      {(currentTab === 'overview' || !currentTab) && (
        <div className="space-y-5">
          <div className="bg-surface rounded-card border border-borderDefault p-6 shadow-soft flex items-center justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-dark">Security Auditor Command Center</h2>
              <p className="text-xs text-neutral-500 mt-1">
                Real-time compliance surveillance, tamper-proof audit trails, and access-control verification.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
                onClick={handleRefresh}
                isLoading={isRefreshing}
              >
                Refresh
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Total Audit Events</span>
              <p className="font-heading text-3xl font-bold text-dark mt-2">
                {stats?.total_events ?? logs.length}
              </p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Privileged Rejections</span>
              <p className="font-heading text-3xl font-bold text-amber-600 mt-2">
                {stats?.privileged_rejections ?? logs.filter((l) => l.result === 'REJECTED').length}
              </p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Authentication Events</span>
              <p className="font-heading text-3xl font-bold text-brand mt-2">
                {stats?.authentication_events ?? logs.filter((l) => l.event_type.startsWith('LOGIN') || l.event_type === 'LOGOUT').length}
              </p>
            </div>
            <div className="bg-surface rounded-card border border-borderDefault p-5 shadow-soft">
              <span className="text-xs font-medium text-neutral-500">Tamper-Proof Trigger</span>
              <p className="font-heading text-base font-bold text-emerald-600 mt-3 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> {stats?.tamper_proof_status ?? 'Active (DB-level)'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* AUDIT LOGS TABLE TAB */}
      {(currentTab === 'logs' || currentTab === 'overview') && (
        <div className="bg-surface rounded-card border border-borderDefault shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderDefault flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-sm font-bold text-dark">Append-Only Audit Trail</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Immutable security logs verified against database trigger protection.
              </p>
            </div>

            {/* Search and Filters Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search user, event, resource..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs bg-subtle border border-borderDefault rounded-btn pl-8 pr-7 py-1.5 text-dark placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-brand w-56 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-dark"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Event Type Filter */}
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-neutral-400" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="text-xs bg-subtle border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
                >
                  <option value="">All Event Types</option>
                  <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
                  <option value="LOGIN_FAILED">LOGIN_FAILED</option>
                  <option value="LOGOUT">LOGOUT</option>
                  <option value="GRADE_MODIFIED">GRADE_MODIFIED</option>
                  <option value="GRADE_MODIFICATION_REJECTED">GRADE_MODIFICATION_REJECTED</option>
                  <option value="ENROLLMENT_CREATED">ENROLLMENT_CREATED</option>
                  <option value="ENROLLMENT_CANCELLED">ENROLLMENT_CANCELLED</option>
                  <option value="COURSE_CREATED">COURSE_CREATED</option>
                  <option value="COURSE_UPDATED">COURSE_UPDATED</option>
                  <option value="COURSE_DELETED">COURSE_DELETED</option>
                  <option value="LECTURER_ASSIGNED_TO_COURSE">LECTURER_ASSIGNED_TO_COURSE</option>
                  <option value="STUDENT_CREATED">STUDENT_CREATED</option>
                  <option value="ROLE_ASSIGNED">ROLE_ASSIGNED</option>
                  <option value="ROLE_REVOKED">ROLE_REVOKED</option>
                  <option value="USER_ENABLED">USER_ENABLED</option>
                  <option value="USER_DISABLED">USER_DISABLED</option>
                  <option value="PRIVILEGED_ACTION_REJECTED">PRIVILEGED_ACTION_REJECTED</option>
                  <option value="UNAUTHORIZED_ACCESS_REJECTED">UNAUTHORIZED_ACCESS_REJECTED</option>
                </select>
              </div>

              {/* Result Filter */}
              <select
                value={resultFilter}
                onChange={(e) => {
                  setResultFilter(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="text-xs bg-subtle border border-borderDefault rounded-btn px-2.5 py-1.5 text-dark focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="all">All Results</option>
                <option value="SUCCESS">SUCCESS only</option>
                <option value="REJECTED">REJECTED only</option>
                <option value="FAILED">FAILED only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-subtle text-neutral-500 font-medium border-b border-borderDefault">
                <tr>
                  <th className="py-3 px-5">Timestamp (UTC)</th>
                  <th className="py-3 px-5">Acting User</th>
                  <th className="py-3 px-5">Event Type</th>
                  <th className="py-3 px-5">Target Resource</th>
                  <th className="py-3 px-5">Result</th>
                  <th className="py-3 px-5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderDefault font-mono">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-neutral-400 font-sans">
                      No audit logs match your search and filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLogs
                    .slice((currentPage - 1) * pageSize, currentPage * pageSize)
                    .map((log) => (
                    <tr key={log.id} className="hover:bg-subtle/50 transition-colors">
                      <td className="py-3 px-5 text-[11px] text-neutral-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3 px-5 font-semibold text-dark font-sans">{log.acting_username}</td>
                      <td className="py-3 px-5">
                        <span className="text-[11px] font-bold text-neutral-700 bg-subtle px-2 py-0.5 rounded border border-borderDefault">
                          {log.event_type}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-neutral-600 text-[11px] truncate max-w-xs">{log.target_resource}</td>
                      <td className="py-3 px-5">{getResultBadge(log.result)}</td>
                      <td className="py-3 px-5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Eye className="w-3.5 h-3.5" />}
                          onClick={() => setSelectedLog(log)}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination */}
          <Pagination
            currentPage={currentPage}
            totalItems={filteredLogs.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
          />
        </div>
      )}

      {/* INSPECT LOG MODAL */}
      <Modal
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        title="Audit Log Event Inspection"
        subtitle={`ID: ${selectedLog?.id}`}
      >
        {selectedLog && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-subtle rounded-btn border border-borderDefault">
              <div>
                <span className="text-neutral-400 font-medium">Timestamp:</span>
                <p className="font-semibold text-dark mt-0.5">{new Date(selectedLog.timestamp).toISOString()}</p>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">Outcome:</span>
                <div className="mt-0.5">{getResultBadge(selectedLog.result)}</div>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">Acting User:</span>
                <p className="font-semibold text-dark mt-0.5">{selectedLog.acting_username}</p>
              </div>
              <div>
                <span className="text-neutral-400 font-medium">Event:</span>
                <p className="font-semibold text-dark mt-0.5">{selectedLog.event_type}</p>
              </div>
            </div>

            <div>
              <span className="text-neutral-500 font-semibold mb-1 block">Sanitized Audit Payload (JSONB):</span>
              <pre className="p-3 bg-neutral-900 text-emerald-400 rounded-btn font-mono text-[11px] overflow-x-auto max-h-48 border border-neutral-800">
                {JSON.stringify(selectedLog.details, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
