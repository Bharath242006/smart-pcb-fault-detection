import { motion } from 'framer-motion';

const colorMap = {
  blue: 'from-blue-500/20 to-sentinel-accent/10 border-sentinel-accent/30 text-sentinel-accent',
  cyan: 'from-cyan-500/20 to-sentinel-cyan/10 border-sentinel-cyan/30 text-sentinel-cyan',
  red: 'from-red-500/20 to-red-600/10 border-red-500/30 text-red-400',
  green: 'from-emerald-500/20 to-green-600/10 border-emerald-500/30 text-emerald-400',
};

export default function StatCard({ title, value, icon: Icon, color = 'blue', suffix = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`glass-card bg-gradient-to-br ${colorMap[color]} border`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold mt-2 text-white">
            {value}
            {suffix && <span className="text-lg text-slate-400 ml-1">{suffix}</span>}
          </p>
        </div>
        {Icon && (
          <div className="p-3 rounded-xl bg-white/5">
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
