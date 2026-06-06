import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle, ClipboardList, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { inspectionAPI, staticUrl } from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inspectionAPI
      .getInspections()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const stats = data?.stats || {};
  const inspections = data?.inspections || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Inspection Dashboard</h1>
        <p className="text-slate-500">Smart PCB Fault Detection System — real-time overview</p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Inspections" value={stats.total_inspections ?? 0} icon={ClipboardList} color="blue" delay={0} />
        <StatCard title="Total Defects" value={stats.total_defects ?? 0} icon={AlertTriangle} color="cyan" delay={0.1} />
        <StatCard title="Critical Defects" value={stats.critical_defects ?? 0} icon={Target} color="red" delay={0.2} />
        <StatCard title="Detection Accuracy" value={stats.detection_accuracy ?? 0} suffix="%" icon={CheckCircle} color="green" delay={0.3} />
      </div>

      <div className="glass-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Inspections</h2>
          <Link to="/inspect" className="btn-primary text-sm py-2 px-4">New Inspection</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-slate-500 border-b border-white/10">
                <th className="text-left py-3 px-2">ID</th>
                <th className="text-left py-3 px-2">Date</th>
                <th className="text-left py-3 px-2">Status</th>
                <th className="text-left py-3 px-2">Defects</th>
                <th className="text-left py-3 px-2">Critical</th>
                <th className="text-left py-3 px-2">Inspector</th>
              </tr>
            </thead>
            <tbody>
              {inspections.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    No inspections yet. <Link to="/inspect" className="text-sentinel-cyan">Start one</Link>
                  </td>
                </tr>
              ) : (
                inspections.map((insp) => (
                  <tr key={insp.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-2 font-mono">#{insp.id}</td>
                    <td className="py-3 px-2">{new Date(insp.inspection_date).toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        insp.status === 'completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {insp.status}
                      </span>
                    </td>
                    <td className="py-3 px-2">{insp.defect_count}</td>
                    <td className="py-3 px-2 text-red-400">{insp.critical_count}</td>
                    <td className="py-3 px-2">{insp.inspector_name || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
