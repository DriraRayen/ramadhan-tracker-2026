interface ScoreDisplayProps {
  score: number;
  percentage: number;
}

const ScoreDisplay = ({ score, percentage }: ScoreDisplayProps) => {
  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Today's Score</p>
          <p className="text-3xl font-bold text-foreground">{score}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Completion</p>
          <p className="text-3xl font-bold text-accent">{percentage}%</p>
        </div>
      </div>
      <div className="w-full bg-secondary rounded-full h-2.5">
        <div
          className="bg-accent h-2.5 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ScoreDisplay;
