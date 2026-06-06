import { motion } from 'framer-motion';

export default function LoadingSpinner({ fullScreen = false, text = 'Processing...' }) {
  const content = (
    <div className="flex flex-col items-center gap-4">
      <motion.div
        className="w-12 h-12 border-2 border-sentinel-accent/30 border-t-sentinel-cyan rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      {text && <p className="text-slate-400 text-sm">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sentinel-900">
        {content}
      </div>
    );
  }
  return <div className="flex justify-center py-12">{content}</div>;
}
