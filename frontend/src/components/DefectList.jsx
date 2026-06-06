const severityColors = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function DefectList({ defects }) {
  if (!defects?.length) {
    return <p className="text-slate-500 text-center py-8">No defects detected</p>;
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {defects.map((d, i) => (
        <div key={d.id || i} className="glass p-4 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium text-white">{d.defect_type}</span>
            <span className={`text-xs px-2 py-1 rounded-full border ${severityColors[d.severity] || severityColors.medium}`}>
              {d.severity}
            </span>
          </div>
          <div className="flex justify-between text-sm text-slate-400">
            <span>Confidence: {(d.confidence * 100).toFixed(1)}%</span>
            {d.coordinates && (
              <span className="font-mono text-xs">
                [{Math.round(d.coordinates.x1)}, {Math.round(d.coordinates.y1)}]
              </span>
            )}
          </div>
          {d.root_cause && (
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">{d.root_cause}</p>
          )}
        </div>
      ))}
    </div>
  );
}
