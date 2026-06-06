import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { inspectionAPI, staticUrl } from '../services/api';

export default function History() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchHistory = useCallback(() => {
    setLoading(true);
    inspectionAPI
      .getHistory({ page, page_size: 10, search: search || undefined, status: status || undefined })
      .then((res) => {
        setItems(res.data.items);
        setTotal(res.data.total);
      })
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false));
  }, [page, search, status]);

  useEffect(() => {
    const t = setTimeout(fetchHistory, 300);
    return () => clearTimeout(t);
  }, [fetchHistory]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this inspection record?')) return;
    try {
      await inspectionAPI.deleteInspection(id);
      toast.success('Deleted');
      fetchHistory();
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleView = async (id) => {
    try {
      const res = await inspectionAPI.getInspection(id);
      setSelected(res.data);
    } catch {
      toast.error('Failed to load inspection');
    }
  };

  const handleReport = async (id) => {
    try {
      const res = await inspectionAPI.generateReport(id);
      window.open(staticUrl(res.data.report_url), '_blank');
    } catch {
      toast.error('Report failed');
    }
  };

  const totalPages = Math.ceil(total / 10) || 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inspection History</h1>
        <p className="text-slate-500">Search, filter, and manage past inspections</p>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            className="input-field pl-10"
            placeholder="Search by ID or inspector..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="input-field w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="completed">Completed</option>
          <option value="processing">Processing</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-500 border-b border-white/10">
                <th className="text-left py-3 px-2">ID</th>
                <th className="text-left py-3 px-2">Date</th>
                <th className="text-left py-3 px-2">Status</th>
                <th className="text-left py-3 px-2">Defects</th>
                <th className="text-left py-3 px-2">Critical</th>
                <th className="text-left py-3 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="py-3 px-2 font-mono">#{item.id}</td>
                  <td className="py-3 px-2">{new Date(item.inspection_date).toLocaleString()}</td>
                  <td className="py-3 px-2">{item.status}</td>
                  <td className="py-3 px-2">{item.defect_count}</td>
                  <td className="py-3 px-2 text-red-400">{item.critical_count}</td>
                  <td className="py-3 px-2">
                    <div className="flex gap-2">
                      <button onClick={() => handleView(item.id)} className="p-2 hover:bg-white/10 rounded-lg" title="View">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleReport(item.id)} className="p-2 hover:bg-white/10 rounded-lg" title="Report">
                        <Download className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/10">
            <span className="text-sm text-slate-500">{total} total records</span>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm py-1 px-3" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
              <span className="text-sm py-1">Page {page} / {totalPages}</span>
              <button className="btn-secondary text-sm py-1 px-3" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50" onClick={() => setSelected(null)}>
          <div className="glass-card max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Inspection #{selected.id}</h3>
            {selected.annotated_image_url && (
              <img src={staticUrl(selected.annotated_image_url)} alt="PCB" className="w-full rounded-xl mb-4" />
            )}
            <p className="text-sm text-slate-400 mb-2">Accuracy: {selected.accuracy_score}% | Time: {selected.detection_time_ms}ms</p>
            <pre className="text-xs text-slate-500 whitespace-pre-wrap">{selected.agent_summary}</pre>
            <button className="btn-secondary mt-4 w-full" onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
