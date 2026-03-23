import { useState } from 'react';
import { Flame, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore, getTodayStr, getStreak } from '@/stores/mood-store';
import { TabBar } from '@/components/TabBar';

export default function CheckIn() {
  const { records, setRecord, todayNote, setTodayNote, isNoteModalOpen, openNoteModal, closeNoteModal } = useMoodStore();
  const todayStr = getTodayStr();
  const todayRecord = records[todayStr] || null;
  const streak = getStreak(records);
  const [pendingStatus, setPendingStatus] = useState<'mad' | 'calm' | null>(null);

  const handleSelect = (status: 'mad' | 'calm') => {
    if (todayRecord) return;
    setPendingStatus(status);
    openNoteModal();
  };

  const handleSave = () => {
    if (!pendingStatus) return;
    setRecord(todayStr, { status: pendingStatus, note: todayNote });
    closeNoteModal();
    setPendingStatus(null);
  };

  const handleCloseModal = () => {
    closeNoteModal();
    setPendingStatus(null);
  };

  const currentStatus = todayRecord?.status || pendingStatus;

  return (
    <div className="relative min-h-screen bg-background bg-dot-paper">
      {/* Decorative scribbles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        <svg className="absolute top-[10%] left-[5%] w-12 h-12 text-foreground" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
          <path d="M 10,50 Q 30,10 50,50 T 90,50" />
        </svg>
        <svg className="absolute top-[20%] right-[10%] w-16 h-16 text-foreground" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
          <path d="M 50,10 L 60,40 L 90,50 L 60,60 L 50,90 L 40,60 L 10,50 L 40,40 Z" />
        </svg>
        <svg className="absolute bottom-[35%] left-[10%] w-20 h-20 text-foreground" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
          <circle cx="50" cy="50" r="40" strokeDasharray="10 10" />
        </svg>
      </div>

      <main className="relative z-10 pt-16 pb-24 flex flex-col items-center min-h-screen">
        <div className="flex-1 w-full max-w-md px-6 flex flex-col items-center">

          {/* Header */}
          <div className="text-center w-full mb-10">
            <h1 className="text-4xl font-black text-foreground tracking-tight leading-tight mb-4">
              Kiki, 你今天 <br /> 发火了吗?
            </h1>
            <motion.div
              className="inline-flex items-center px-4 py-2 bg-card rounded-full border-[3px] border-border-heavy shadow-sticker-sm"
              style={{ rotate: 2 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-sm font-bold text-foreground">
                连续 <span className="text-primary text-lg px-1">{streak}</span> 天没发火
              </span>
            </motion.div>
          </div>

          {/* Cards */}
          <div className="relative w-full flex justify-center items-center gap-5 mt-4 px-2">
            {/* Mad */}
            <motion.button
              onClick={() => handleSelect('mad')}
              disabled={!!todayRecord}
              className={`relative w-[140px] h-[200px] rounded-3xl border-[3px] border-border-heavy flex flex-col items-center justify-center gap-6 transition-colors origin-bottom
                ${todayRecord?.status === 'mad'
                  ? 'bg-primary shadow-sticker-lg z-10 -translate-y-4 scale-105'
                  : todayRecord?.status === 'calm'
                    ? 'bg-card opacity-40 grayscale scale-95'
                    : 'bg-primary shadow-sticker -rotate-6'
                }`}
              whileHover={!todayRecord ? { y: -8, boxShadow: '6px 8px 0px 0px hsl(24 6% 16%)' } : {}}
              whileTap={!todayRecord ? { scale: 0.96, y: 2, boxShadow: '2px 2px 0px 0px hsl(24 6% 16%)' } : {}}
            >
              <div className="w-[72px] h-[72px] rounded-full bg-card border-2 border-border-heavy flex items-center justify-center shadow-sticker-sm">
                <Flame className="w-10 h-10 text-primary" fill="currentColor" />
              </div>
              <span className="text-2xl font-black text-primary-foreground tracking-wider">发了！</span>
            </motion.button>

            {/* Calm */}
            <motion.button
              onClick={() => handleSelect('calm')}
              disabled={!!todayRecord}
              className={`relative w-[140px] h-[200px] rounded-3xl border-[3px] border-border-heavy flex flex-col items-center justify-center gap-6 transition-colors origin-bottom
                ${todayRecord?.status === 'calm'
                  ? 'bg-secondary shadow-sticker-lg z-10 -translate-y-4 scale-105'
                  : todayRecord?.status === 'mad'
                    ? 'bg-card opacity-40 grayscale scale-95'
                    : 'bg-secondary shadow-sticker rotate-6 translate-y-4'
                }`}
              whileHover={!todayRecord ? { y: -8, boxShadow: '6px 8px 0px 0px hsl(24 6% 16%)' } : {}}
              whileTap={!todayRecord ? { scale: 0.96, y: 2, boxShadow: '2px 2px 0px 0px hsl(24 6% 16%)' } : {}}
            >
              <div className="w-[72px] h-[72px] rounded-full bg-card border-2 border-border-heavy flex items-center justify-center shadow-sticker-sm">
                <Smile className="w-10 h-10 text-secondary" />
              </div>
              <span className="text-2xl font-black text-foreground tracking-wider">没有~</span>
            </motion.button>
          </div>

          {/* Face */}
          <div className="mt-14 w-32 h-20 opacity-60 pointer-events-none">
            {currentStatus === 'mad' && (
              <svg viewBox="0 0 100 50" className="w-full h-full text-foreground" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20,20 L35,30 M80,20 L65,30" />
                <path d="M40,40 Q50,30 60,40" />
                <path d="M10,10 L30,5 M90,10 L70,5" />
              </svg>
            )}
            {currentStatus === 'calm' && (
              <svg viewBox="0 0 100 50" className="w-full h-full text-foreground" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20,30 Q30,20 40,30 M60,30 Q70,20 80,30" />
                <path d="M45,40 Q50,45 55,40" fill="currentColor" />
                <circle cx="20" cy="40" r="5" fill="#FFC0CB" stroke="none" />
                <circle cx="80" cy="40" r="5" fill="#FFC0CB" stroke="none" />
              </svg>
            )}
            {!currentStatus && (
              <svg viewBox="0 0 100 50" className="w-full h-full text-foreground" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20,25 Q30,15 40,25 M60,25 Q70,15 80,25" />
                <path d="M40,40 Q50,50 60,40 Z" fill="currentColor" />
                <path d="M30,5 L40,15 M70,5 L60,15" />
              </svg>
            )}
          </div>

          {/* Status text */}
          {todayRecord && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-center"
            >
              <p className="text-muted-foreground font-bold text-sm">
                今天已经签到啦 {todayRecord.status === 'mad' ? '🔥' : '✨'}
              </p>
              {todayRecord.note && (
                <p className="text-muted-foreground text-xs mt-1">"{todayRecord.note}"</p>
              )}
            </motion.div>
          )}
        </div>
      </main>

      {/* Note Modal */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm flex items-end justify-center"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="w-full max-w-md bg-card border-t-4 border-border-heavy rounded-t-[32px] p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">
                  {pendingStatus === 'mad' ? '怎么炸毛的？🔥' : '夸夸自己 ✨'}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="w-8 h-8 rounded-full bg-background border-2 border-border-heavy flex items-center justify-center font-bold text-sm"
                >
                  ✕
                </button>
              </div>

              <textarea
                autoFocus
                value={todayNote}
                onChange={(e) => setTodayNote(e.target.value)}
                placeholder={pendingStatus === 'mad' ? '是什么让你着火了...' : '今天有什么开心的事...'}
                className="w-full h-24 p-4 rounded-2xl border-2 border-border-heavy bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
              />

              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 py-3 rounded-full border-2 border-border-heavy bg-background font-bold text-sm shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all"
                >
                  算了不说了
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 py-3 rounded-full border-2 border-border-heavy bg-primary text-primary-foreground font-bold text-sm shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all"
                >
                  记下来！
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TabBar />
    </div>
  );
}
