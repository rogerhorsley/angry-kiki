import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface MoodRecord {
  status: 'mad' | 'calm';
  note: string;
}

export interface Badge {
  id: string;
  name: string;
  desc: string;
  isUnlocked: boolean;
  icon: string;
}

interface MoodState {
  records: Record<string, MoodRecord>;
  todayNote: string;
  isNoteModalOpen: boolean;

  setRecord: (date: string, record: MoodRecord) => void;
  setTodayNote: (note: string) => void;
  openNoteModal: () => void;
  closeNoteModal: () => void;
}

const SEED_RECORDS: Record<string, MoodRecord> = {
  "2024-06-01": { status: "mad", note: "早起没赶上地铁..." },
  "2024-06-02": { status: "mad", note: "外卖撒了" },
  "2024-06-03": { status: "calm", note: "" },
  "2024-06-04": { status: "calm", note: "喝了全糖奶茶" },
  "2024-06-05": { status: "calm", note: "" },
  "2024-06-06": { status: "mad", note: "甲方强行改需求" },
  "2024-06-07": { status: "mad", note: "下班又下雨" },
  "2024-06-08": { status: "mad", note: "又被催婚了！！！" },
  "2024-06-09": { status: "calm", note: "周末躺尸，美滋滋" },
  "2024-06-10": { status: "calm", note: "" },
  "2024-06-11": { status: "calm", note: "一切正常无事发生" },
  "2024-06-12": { status: "calm", note: "又忍过了一天^^" },
  "2024-06-13": { status: "calm", note: "" },
  "2024-06-14": { status: "calm", note: "" },
  "2024-06-15": { status: "calm", note: "今天居然没生气！" },
};

export const BADGES: Badge[] = [
  { id: "1", name: "一周冷静星", desc: "连续7天没发火", isUnlocked: true, icon: "star" },
  { id: "2", name: "火药桶", desc: "连续3天发火", isUnlocked: true, icon: "barrel" },
  { id: "3", name: "没完小天使", desc: "累计30天没发火", isUnlocked: false, icon: "angel" },
  { id: "4", name: "冷静大师", desc: "连续30天没发火", isUnlocked: false, icon: "master" },
  { id: "5", name: "初入江湖", desc: "首次记录情绪", isUnlocked: true, icon: "sword" },
  { id: "6", name: "无欲无求", desc: "连续100天平静", isUnlocked: false, icon: "lotus" },
];

export const useMoodStore = create<MoodState>()(
  persist(
    (set) => ({
      records: SEED_RECORDS,
      todayNote: '',
      isNoteModalOpen: false,

      setRecord: (date, record) =>
        set((state) => ({
          records: { ...state.records, [date]: record },
        })),

      setTodayNote: (note) => set({ todayNote: note }),
      openNoteModal: () => set({ isNoteModalOpen: true }),
      closeNoteModal: () => set({ isNoteModalOpen: false, todayNote: '' }),
    }),
    { name: 'kiki-mood-store' }
  )
);

// Helper functions
export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getStreak(records: Record<string, MoodRecord>): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const rec = records[key];
    if (!rec) {
      if (i === 0) continue; // today not yet recorded
      break;
    }
    if (rec.status === 'calm') streak++;
    else break;
  }
  return streak;
}

export function getStats(records: Record<string, MoodRecord>) {
  const entries = Object.values(records);
  const mad = entries.filter((r) => r.status === 'mad').length;
  const calm = entries.filter((r) => r.status === 'calm').length;
  const total = mad + calm || 1;
  return {
    pie: { mad: Math.round((mad / total) * 100), calm: Math.round((calm / total) * 100) },
    bars: [
      { label: "暴躁", value: Math.round(mad * 0.4) },
      { label: "不爽", value: Math.round(mad * 0.6) },
      { label: "还行", value: Math.round(calm * 0.6) },
      { label: "佛系", value: Math.round(calm * 0.4) },
    ],
    line: (() => {
      const days = ["一", "二", "三", "四", "五", "六", "日"];
      const today = new Date();
      const dayOfWeek = today.getDay() || 7;
      return days.map((label, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - (dayOfWeek - 1 - i));
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const rec = records[key];
        return { day: label, value: rec ? (rec.status === 'mad' ? 1 : 0) : 0 };
      });
    })(),
  };
}
