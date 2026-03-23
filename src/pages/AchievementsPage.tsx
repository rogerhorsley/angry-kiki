import { useState } from 'react';
import { Star, Flame, Heart, Zap, Swords, Flower2, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodRecords, getStreak } from '@/hooks/useMoodData';
import { TabBar } from '@/components/TabBar';

interface Badge {
  id: string; name: string; desc: string; isUnlocked: boolean; icon: string;
}

const ICON_MAP: Record<string, typeof Star> = { star: Star, barrel: Flame, angel: Heart, master: Zap, sword: Swords, lotus: Flower2 };

function computeBadges(records: { status: string }[]): Badge[] {
  const totalCalm = records.filter((r) => r.status === 'calm').length;
  const hasRecords = records.length > 0;
  
  // Simple streak calc
  let maxCalmStreak = 0, currentCalmStreak = 0, maxMadStreak = 0, currentMadStreak = 0;
  const sorted = [...records].sort((a, b) => 0); // already sorted by query
  sorted.forEach((r) => {
    if (r.status === 'calm') { currentCalmStreak++; maxCalmStreak = Math.max(maxCalmStreak, currentCalmStreak); currentMadStreak = 0; }
    else { currentMadStreak++; maxMadStreak = Math.max(maxMadStreak, currentMadStreak); currentCalmStreak = 0; }
  });

  return [
    { id: "1", name: "一周冷静星", desc: "连续7天没发火", isUnlocked: maxCalmStreak >= 7, icon: "star" },
    { id: "2", name: "火药桶", desc: "连续3天发火", isUnlocked: maxMadStreak >= 3, icon: "barrel" },
    { id: "3", name: "没完小天使", desc: "累计30天没发火", isUnlocked: totalCalm >= 30, icon: "angel" },
    { id: "4", name: "冷静大师", desc: "连续30天没发火", isUnlocked: maxCalmStreak >= 30, icon: "master" },
    { id: "5", name: "初入江湖", desc: "首次记录情绪", isUnlocked: hasRecords, icon: "sword" },
    { id: "6", name: "无欲无求", desc: "连续100天平静", isUnlocked: maxCalmStreak >= 100, icon: "lotus" },
  ];
}

export default function AchievementsPage() {
  const { data: records = [] } = useMoodRecords();
  const streak = getStreak(records);
  const badges = computeBadges(records);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const unlockedCount = badges.filter((b) => b.isUnlocked).length;
  const level = Math.floor(records.length / 10) + 1;
  const progress = (records.length % 10) * 10;

  return (
    <div className="relative min-h-screen bg-background bg-dot-paper">
      <main className="relative z-10 pt-12 pb-24 px-5 max-w-md mx-auto">
        <h1 className="text-2xl font-black mb-6">成就系统 🏆</h1>

        <div className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-6 mb-4 text-center">
          <div className="w-20 h-20 mx-auto rounded-full border-[3px] border-border-heavy bg-primary/10 flex items-center justify-center shadow-sticker-sm mb-3">
            <Star className="w-10 h-10 text-primary" fill="currentColor" />
          </div>
          <h2 className="text-xl font-black">情绪大师 Lv.{level}</h2>
          <p className="text-sm text-muted-foreground mt-1">当前连胜: {streak}天</p>
          <div className="mt-4 w-full h-5 bg-background rounded-full border-2 border-border-heavy overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} className="h-full bg-primary rounded-full" />
          </div>
          <p className="text-xs text-muted-foreground mt-1 font-bold">{progress}% → Lv.{level + 1}</p>
        </div>

        <div className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-5">
          <h3 className="font-black text-base mb-4">徽章墙 ({unlockedCount}/{badges.length})</h3>
          <div className="grid grid-cols-3 gap-3">
            {badges.map((badge) => {
              const IconComp = ICON_MAP[badge.icon] || Star;
              return (
                <motion.button key={badge.id} whileTap={{ scale: 0.95 }} onClick={() => setSelectedBadge(badge)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 border-border-heavy transition-all
                    ${badge.isUnlocked ? 'bg-background shadow-sticker-sm active:shadow-none active:translate-y-[2px]' : 'bg-muted opacity-50'}`}>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 border-border-heavy ${badge.isUnlocked ? 'bg-primary/10' : 'bg-muted'}`}>
                    {badge.isUnlocked ? <IconComp className="w-6 h-6 text-primary" /> : <Lock className="w-5 h-5 text-muted-foreground" />}
                  </div>
                  <span className="text-[11px] font-bold text-center leading-tight">{badge.name}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </main>

      <AnimatePresence>
        {selectedBadge && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-6"
            onClick={() => setSelectedBadge(null)}>
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker-lg p-6 max-w-xs w-full text-center"
              onClick={(e) => e.stopPropagation()}>
              {(() => {
                const IC = ICON_MAP[selectedBadge.icon] || Star;
                return <>
                  <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center border-[3px] border-border-heavy mb-4 ${selectedBadge.isUnlocked ? 'bg-primary/10' : 'bg-muted'}`}>
                    {selectedBadge.isUnlocked ? <IC className="w-10 h-10 text-primary" /> : <Lock className="w-8 h-8 text-muted-foreground" />}
                  </div>
                  <h3 className="text-xl font-black">{selectedBadge.name}</h3>
                  <p className="text-sm text-muted-foreground mt-2">{selectedBadge.desc}</p>
                  <p className={`mt-3 text-sm font-bold ${selectedBadge.isUnlocked ? 'text-primary' : 'text-muted-foreground'}`}>
                    {selectedBadge.isUnlocked ? '已解锁 🎉' : '未解锁 🔒'}
                  </p>
                </>;
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <TabBar />
    </div>
  );
}
