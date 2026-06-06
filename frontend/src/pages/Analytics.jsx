import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';
import { inspectionAPI } from '../services/api';
import { AlertTriangle, CheckCircle, ClipboardList, Target } from 'lucide-react';

const COLORS = ['#0ea5e9', '#22d3ee', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981', '#ec4899', '#6366f1'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inspectionAPI
      .getAnalytics()
      .then((res) => setData(res.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading analytics..." />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-slate-500">Inspection trends and defect distribution</p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Inspections" value={data.total_inspections} icon={ClipboardList} color="blue" />
        <StatCard title="Total Defects" value={data.total_defects} icon={AlertTriangle} color="cyan" />
        <StatCard title="Critical Defects" value={data.critical_defects} icon={Target} color="red" />
        <StatCard title="Avg Accuracy" value={data.detection_accuracy} suffix="%" icon={CheckCircle} color="green" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="font-semibold mb-4">Daily Inspection Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data.daily_trends}>
              <defs>
                <linearGradient id="colorInsp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              <Area type="monotone" dataKey="inspections" stroke="#0ea5e9" fill="url(#colorInsp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-4">Weekly Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.weekly_trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="week" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              <Bar dataKey="inspections" fill="#22d3ee" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-4">Monthly Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.monthly_trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              <Line type="monotone" dataKey="inspections" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-4">Detection Accuracy</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.accuracy_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="id" stroke="#64748b" />
              <YAxis domain={[0, 100]} stroke="#64748b" />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-4">Defect Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.defect_distribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {data.defect_distribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold mb-4">Severity Distribution</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.severity_distribution} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#64748b" />
              <YAxis dataKey="name" type="category" stroke="#64748b" width={80} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155' }} />
              <Bar dataKey="value" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data.common_defects?.length > 0 && (
        <div className="glass-card">
          <h3 className="font-semibold mb-4">Most Common Defects</h3>
          <div className="space-y-2">
            {data.common_defects.map((d, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-sm w-48 truncate">{d.name}</span>
                <div className="flex-1 h-2 bg-sentinel-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sentinel-accent to-sentinel-cyan rounded-full"
                    style={{ width: `${(d.value / (data.common_defects[0]?.value || 1)) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-mono text-sentinel-cyan">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
