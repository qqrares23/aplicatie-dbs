import { useEffect, useState, useMemo } from "react";
import type { AuthUser } from "../App";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api";

type AdminAuditProps = {
  user: AuthUser;
};

type AuditLog = {
  auditid: number;
  ts: string;
  userid: number;
  action: string;
  tablename?: string;
  rowid?: number;
  details?: string;
};

export default function AdminAudit({ user }: AdminAuditProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filtering State
  const [filterAction, setFilterAction] = useState<string>("ALL");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // Load Data
  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch(`${API_BASE}/admin/audit.php?limit=200`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load logs");
        const data = await res.json();
        setLogs(data.logs || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading logs");
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  // Filter Logs
  const filteredLogs = useMemo(() => {
    if (filterAction === "ALL") return logs;
    return logs.filter(l => l.action === filterAction);
  }, [logs, filterAction]);

  // Get Unique Actions for Dropdown
  const actionTypes = useMemo(() => {
    return Array.from(new Set(logs.map(l => l.action)));
  }, [logs]);

  // Helper for Badge Colors
  const getBadgeClass = (action: string) => {
    if (action.includes("LOGIN") || action.includes("REGISTER")) return "badge-info";
    if (action.includes("BID")) return "badge-success";
    if (action.includes("AUCTION")) return "badge-warning";
    return "badge-ghost";
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* 1. SINGLE STAT CARD (Simplified) */}
      <div className="stats shadow bg-base-100 border border-base-200 w-full">
        <div className="stat">
          <div className="stat-figure text-primary">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-8 h-8 stroke-current"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
          </div>
          <div className="stat-title">Total Audit Logs</div>
          <div className="stat-value text-primary">{logs.length}</div>
          <div className="stat-desc">Displaying last 200 system events</div>
        </div>
      </div>

      {/* 2. CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-base-100 p-4 rounded-xl shadow gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <span className="font-bold text-sm">Filter Activity:</span>
          <select 
            className="select select-bordered select-sm flex-1 sm:flex-none"
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
          >
            <option value="ALL">Show All</option>
            {actionTypes.map(action => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>
        </div>
        <button 
          onClick={() => window.location.reload()} 
          className="btn btn-sm btn-outline gap-2"
        >
          Refresh Data
        </button>
      </div>

      {error && <div className="alert alert-error"><span>{error}</span></div>}

      {/* 3. LOGS TABLE */}
      {loading ? (
        <div className="flex justify-center p-12">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="card bg-base-100 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead className="bg-base-200">
                <tr>
                  <th>Time</th>
                  <th>User ID</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th className="w-16"></th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.auditid} className="hover">
                    <td>
                      <div className="flex flex-col">
                        <span className="font-bold text-sm">
                          {new Date(log.ts).toLocaleDateString()}
                        </span>
                        <span className="text-xs opacity-60">
                          {new Date(log.ts).toLocaleTimeString()}
                        </span>
                      </div>
                    </td>
                    <td>
                       <div className="tooltip" data-tip={`User ID: ${log.userid}`}>
                         <span className="badge badge-ghost badge-sm">{log.userid}</span>
                       </div>
                    </td>
                    <td>
                      <span className={`badge ${getBadgeClass(log.action)} font-bold`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="max-w-[200px] truncate opacity-70 text-sm">
                      {log.details}
                    </td>
                    <td>
                      <button 
                        className="btn btn-xs btn-ghost"
                        onClick={() => setSelectedLog(log)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                   <tr>
                      <td colSpan={5} className="text-center py-12 opacity-50">
                        No logs match your filter.
                      </td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. DETAIL MODAL */}
      {selectedLog && (
        <div className="modal modal-open">
          <div className="modal-box relative">
            <button 
              className="btn btn-sm btn-circle absolute right-2 top-2"
              onClick={() => setSelectedLog(null)}
            >
              ✕
            </button>
            <h3 className="text-lg font-bold mb-4">Log Details #{selectedLog.auditid}</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-bold block opacity-70">Timestamp</span>
                  {new Date(selectedLog.ts).toLocaleString()}
                </div>
                <div>
                  <span className="font-bold block opacity-70">Action</span>
                  <span className={`badge ${getBadgeClass(selectedLog.action)}`}>
                    {selectedLog.action}
                  </span>
                </div>
                <div>
                   <span className="font-bold block opacity-70">User ID</span>
                   {selectedLog.userid}
                </div>
                <div>
                   <span className="font-bold block opacity-70">Target Entity</span>
                   {selectedLog.tablename || "N/A"} {selectedLog.rowid ? `#${selectedLog.rowid}` : ""}
                </div>
              </div>

              <div className="divider"></div>

              <div className="bg-base-200 p-4 rounded-lg">
                <span className="font-bold block mb-2 opacity-70">Full Details:</span>
                <pre className="whitespace-pre-wrap text-sm font-mono break-all">
                  {selectedLog.details || "No additional details provided."}
                </pre>
              </div>
            </div>

            <div className="modal-action">
              <button className="btn" onClick={() => setSelectedLog(null)}>Close</button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setSelectedLog(null)}></div>
        </div>
      )}
    </div>
  );
}