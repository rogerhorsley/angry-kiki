import { useMoodRecords, getStats } from '@/hooks/useMoodData';
import { TabBar } from '@/components/TabBar';

export default function StatsPage() {
  const { data: records = [] } = useMoodRecords();
  const stats = getStats(records);
  const maxBarValue = Math.max(...stats.bars.map((b) => b.value), 1);

  return (
    <div className="relative min-h-screen bg-background bg-dot-paper">
      <main className="relative z-10 pt-12 pb-24 px-5 max-w-md mx-auto">
        <h1 className="text-2xl font-black mb-6">情绪统计 📊</h1>

        <div className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-5 mb-4">
          <h3 className="font-black text-base mb-4">发火占比</h3>
          <div className="flex items-center gap-6">
            <div className="relative w-28 h-28 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-secondary" strokeWidth="3.5" strokeDasharray={`${stats.pie.calm} ${100 - stats.pie.calm}`} strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-primary" strokeWidth="3.5" strokeDasharray={`${stats.pie.mad} ${100 - stats.pie.mad}`} strokeDashoffset={`-${stats.pie.calm}`} />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-black text-foreground">{stats.pie.mad}%🔥</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-primary border-2 border-border-heavy" /><span className="text-sm font-bold">发火 {stats.pie.mad}%</span></div>
              <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-secondary border-2 border-border-heavy" /><span className="text-sm font-bold">平静 {stats.pie.calm}%</span></div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-5">
          <h3 className="font-black text-base mb-4">情绪类型</h3>
          <div className="space-y-3">
            {stats.bars.map((bar, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm font-bold w-10 text-right">{bar.label}</span>
                <div className="flex-1 h-8 bg-background rounded-full border-2 border-border-heavy overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${i < 2 ? 'bg-primary' : 'bg-secondary'}`} style={{ width: `${(bar.value / maxBarValue) * 100}%` }} />
                </div>
                <span className="text-sm font-black w-6">{bar.value}</span>
              </div>
            ))}
          </div>
        </div>

        {records.length === 0 && (
          <div className="mt-8 text-center text-muted-foreground">
            <p className="font-bold">还没有数据</p>
            <p className="text-sm mt-1">去签到页记录你的第一天吧 ✨</p>
          </div>
        )}
      </main>
      <TabBar />
    </div>
  );
}
