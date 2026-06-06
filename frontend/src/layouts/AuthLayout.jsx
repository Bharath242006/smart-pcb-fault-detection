import { Link, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-sentinel-900 bg-pcb-grid flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-sentinel-accent/5 via-transparent to-sentinel-cyan/5 pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <div className="p-3 rounded-2xl bg-sentinel-accent/20 border border-sentinel-accent/30">
            <Cpu className="w-8 h-8 text-sentinel-cyan" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-sentinel-accent to-sentinel-cyan bg-clip-text text-transparent">
              Smart PCB Fault Detection System
            </h1>
            <p className="text-xs text-slate-500">Intelligent Multi-Agent Analysis</p>
          </div>
        </Link>
        <Outlet />
      </motion.div>
    </div>
  );
}
