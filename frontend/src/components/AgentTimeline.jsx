import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';

const AGENT_COLORS = {
  'Vision Agent': 'text-blue-400',
  'Detection Agent': 'text-cyan-400',
  'Classification Agent': 'text-purple-400',
  'Root Cause Agent': 'text-amber-400',
  'Repair Recommendation Agent': 'text-emerald-400',
  'Report Agent': 'text-sentinel-accent',
};

export default function AgentTimeline({ logs }) {
  if (!logs?.length) return null;

  return (
    <div className="glass-card">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Bot className="w-5 h-5 text-sentinel-cyan" />
        Multi-Agent Workflow
      </h3>
      <div className="space-y-3">
        {logs.map((log, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex gap-3 items-start"
          >
            <div className="w-2 h-2 mt-2 rounded-full bg-sentinel-cyan shrink-0" />
            <div>
              <p className={`text-sm font-medium ${AGENT_COLORS[log.agent_name] || 'text-white'}`}>
                {log.agent_name}
              </p>
              <p className="text-xs text-slate-500">{log.action}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
