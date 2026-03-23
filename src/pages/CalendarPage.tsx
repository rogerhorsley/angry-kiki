import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flame, Smile } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMoodStore } from '@/stores/mood-store';
import { TabBar } from '@/components/TabBar';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarPage() {
  const { records } = useMoodStore();
  const [currentMonth, setCurrentMonth] = useState(new Date(2024, 5, 1)); // June 2024 for demo
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() - 1);
    setCurrentMonth(d);
    setSelectedDate(null);
  };
  const nextMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + 1);
    setCurrentMonth(d);
    setSelectedDate(null);
  };

  const selectedRecord = selectedDate ? records[selectedDate] : null;

  // Week summary
  const weekSummary = (() => {
    const mad = Object.entries(records).filter(([k, v]) => {
      const d = new Date(k);
      return d.getMonth() === month && d.getFullYear() === year && v.status === 'mad';
    }).length;
    const calm = Object.entries(records).filter(([k, v]) => {
      const d = new Date(k);
      return d.getMonth() === month && d.getFullYear() === year && v.status === 'calm';
    }).length;
    return { mad, calm };
  })();

  return (
    <div className="relative min-h-screen bg-background bg-dot-paper">
      <main className="relative z-10 pt-12 pb-24 px-5 max-w-md mx-auto">
        {/* Month header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="w-10 h-10 rounded-full border-2 border-border-heavy bg-card flex items-center justify-center shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-black">{year}年{month + 1}月</h2>
          <button onClick={nextMonth} className="w-10 h-10 rounded-full border-2 border-border-heavy bg-card flex items-center justify-center shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-bold text-muted-foreground py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-4">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="w-full aspect-square" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const record = records[dateStr];
              const isSelected = selectedDate === dateStr;

              return (
                <motion.button
                  key={day}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                  className={`w-full aspect-square rounded-xl flex items-center justify-center text-sm font-bold transition-all border-2
                    ${record?.status === 'mad'
                      ? 'bg-primary text-primary-foreground border-border-heavy shadow-sticker-sm'
                      : record?.status === 'calm'
                        ? 'bg-secondary text-foreground border-border-heavy shadow-sticker-sm'
                        : 'bg-transparent text-muted-foreground border-transparent'
                    }
                    ${isSelected ? 'ring-2 ring-ring ring-offset-2' : ''}
                  `}
                >
                  {day}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Selected day detail */}
        <AnimatePresence>
          {selectedDate && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mt-4 bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-5"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 border-border-heavy ${selectedRecord?.status === 'mad' ? 'bg-primary/10' : selectedRecord?.status === 'calm' ? 'bg-secondary/10' : 'bg-muted'}`}>
                  {selectedRecord?.status === 'mad' ? <Flame className="w-5 h-5 text-primary" /> : selectedRecord?.status === 'calm' ? <Smile className="w-5 h-5 text-secondary" /> : <span className="text-muted-foreground text-xs">—</span>}
                </div>
                <div>
                  <p className="font-black text-lg">
                    {selectedDate.split('-')[1]}月{parseInt(selectedDate.split('-')[2])}日
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedRecord ? (selectedRecord.status === 'mad' ? '发火了！🔥' : '没发火 ✨') : '没有记录'}
                  </p>
                </div>
              </div>
              {selectedRecord?.note && (
                <p className="mt-3 text-sm text-muted-foreground bg-background rounded-xl p-3 border border-border">
                  "{selectedRecord.note}"
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Month summary */}
        <div className="mt-4 bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-5">
          <h3 className="font-black text-base mb-3">本月回顾</h3>
          <div className="flex gap-4">
            <div className="flex-1 bg-primary/10 rounded-2xl p-3 text-center border-2 border-border-heavy">
              <p className="text-2xl font-black text-primary">{weekSummary.mad}</p>
              <p className="text-xs font-bold text-muted-foreground">发火天数 🔥</p>
            </div>
            <div className="flex-1 bg-secondary/10 rounded-2xl p-3 text-center border-2 border-border-heavy">
              <p className="text-2xl font-black text-secondary">{weekSummary.calm}</p>
              <p className="text-xs font-bold text-muted-foreground">平静天数 ✨</p>
            </div>
          </div>
        </div>
      </main>
      <TabBar />
    </div>
  );
}
