import { motion } from 'framer-motion';

export default function ProgressBar({ value, max, label, color = '#6366f1', showPercent = true }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const isComplete = percent >= 100;
  const milestones = [25, 50, 75];

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        {label && <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">{label}</span>}
        {showPercent && (
          <span className="text-sm font-black" style={{ color: isComplete ? 'var(--color-success)' : color }}>
            {value} <span className="text-xs opacity-40">/</span> {max} {showPercent === 'pages' ? 'pages' : ''}
            <span className="ml-2 text-xs font-bold" style={{ color: 'var(--color-muted)' }}>
              {percent}%
            </span>
          </span>
        )}
      </div>
      <div
        className="relative h-4 rounded-full bg-white/5 border border-white/5 overflow-visible"
      >
        {/* Milestones */}
        {milestones.map((m) => (
          <div
            key={m}
            className={`absolute top-1/2 -translate-y-1/2 w-1 h-4 rounded-full z-10 transition-all duration-500 ${
              percent >= m ? 'bg-white opacity-40 scale-y-110' : 'bg-white/10'
            } ${percent >= m && m === 75 ? 'animate-glow' : ''}`}
            style={{ left: `${m}%` }}
          />
        ))}

        {/* Progress Fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ type: 'spring', damping: 20, stiffness: 60 }}
          className={`h-full rounded-full relative ${isComplete ? 'animate-glow' : ''}`}
          style={{
            background: isComplete 
              ? 'linear-gradient(90deg, #10b981, #34d399)' 
              : `linear-gradient(90deg, ${color}, ${color}dd)`,
            boxShadow: isComplete ? '0 0 15px rgba(16, 185, 129, 0.4)' : `0 0 8px ${color}22`,
          }}
        >
          {percent > 15 && (
            <motion.div 
              animate={{ opacity: [0.1, 0.3, 0.1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" 
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
