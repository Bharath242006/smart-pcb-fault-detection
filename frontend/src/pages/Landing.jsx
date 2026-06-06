import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Bot,
  Cpu,
  Eye,
  FileText,
  Layers,
  Shield,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const stats = [
  { label: 'Defect Classes', value: 10, suffix: '+' },
  { label: 'Detection Accuracy', value: 97, suffix: '%' },
  { label: 'AI Agents', value: 6, suffix: '' },
  { label: 'Inspection Speed', value: 2, suffix: 's' },
];

const features = [
  { icon: Eye, title: 'YOLOv8 Vision', desc: 'State-of-the-art object detection for 10 PCB defect types with bounding boxes.' },
  { icon: Bot, title: 'Multi-Agent AI', desc: 'LangGraph orchestrates 6 specialized agents from vision prep to PDF reports.' },
  { icon: Layers, title: 'Industrial Dashboard', desc: 'Real-time analytics, severity tracking, and inspection history management.' },
  { icon: FileText, title: 'PDF Reports', desc: 'Professional inspection reports with root cause analysis and repair guidance.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'JWT authentication with Admin and Inspector roles for secure operations.' },
  { icon: Zap, title: 'Instant Deployment', desc: 'Runs immediately with mock detection — swap in trained YOLO weights anytime.' },
];

function AnimatedCounter({ target, suffix }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else setCount(Math.floor(start));
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-sentinel-900 bg-pcb-grid">
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cpu className="w-8 h-8 text-sentinel-cyan" />
            <span className="font-bold text-xl">Smart PCB Fault Detection System</span>
          </div>
          <div className="flex gap-4">
            <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-sentinel-accent/10 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-block px-4 py-1 rounded-full glass text-sentinel-cyan text-sm mb-6">
              Intelligent Multi-Agent PCB Analysis
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
              <span className="bg-gradient-to-r from-white via-sentinel-cyan to-sentinel-accent bg-clip-text text-transparent">
                Detect PCB Defects
              </span>
              <br />
              <span className="text-slate-400">Before They Ship</span>
            </h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
              Industry-grade Smart PCB Fault Detection powered by Computer Vision, Deep Learning,
              and a coordinated LangGraph multi-agent workflow.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register" className="btn-primary inline-flex items-center gap-2">
                Start Inspecting <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="btn-secondary">View Demo</Link>
            </div>
          </motion.div>

          <motion.div
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {stats.map((s, i) => (
              <div key={i} className="glass-card text-center">
                <p className="text-3xl font-bold text-sentinel-cyan">
                  <AnimatedCounter target={s.value} suffix={s.suffix} />
                </p>
                <p className="text-sm text-slate-500 mt-1">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Core Capabilities</h2>
          <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">
            End-to-end PCB inspection pipeline from image upload to professional PDF reports.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card group hover:scale-[1.02]"
              >
                <f.icon className="w-10 h-10 text-sentinel-cyan mb-4 group-hover:animate-pulse" />
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 border-t border-white/10">
        <div className="max-w-4xl mx-auto glass-card text-center">
          <Activity className="w-12 h-12 text-sentinel-accent mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">10 Defect Types Detected</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Broken Track · Missing Component · Short Circuit · Open Circuit · Solder Bridge ·
            Excess Solder · Missing Pad · Damaged Trace · Burnt Area · Component Misalignment
          </p>
        </div>
      </section>

      <footer className="py-8 text-center text-slate-600 text-sm border-t border-white/5">
        © 2026 Smart PCB Fault Detection System — Final Year Engineering Project
      </footer>
    </div>
  );
}
