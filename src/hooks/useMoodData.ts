import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface MoodRecord {
  id: string;
  date: string;
  status: 'mad' | 'calm';
  note: string | null;
}

export interface FireQuote {
  id: string;
  quote: string;
  context: string | null;
  mood_record_id: string | null;
  created_at: string;
}

export function useMoodRecords() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['mood-records', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mood_records')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return (data || []) as MoodRecord[];
    },
    enabled: !!user,
  });
}

export function useRecordsMap() {
  const { data: records } = useMoodRecords();
  const map: Record<string, MoodRecord> = {};
  records?.forEach((r) => { map[r.date] = r; });
  return map;
}

export function useUpsertRecord() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ date, status, note }: { date: string; status: string; note: string }) => {
      const { data, error } = await supabase
        .from('mood_records')
        .upsert({ user_id: user!.id, date, status, note }, { onConflict: 'user_id,date' })
        .select()
        .single();
      if (error) throw error;
      return data as MoodRecord;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mood-records'] }),
  });
}

export function useFireQuotes() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['fire-quotes', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('fire_quotes')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as FireQuote[];
    },
    enabled: !!user,
  });
}

export function useAddFireQuote() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ quote, context, mood_record_id }: { quote: string; context?: string; mood_record_id?: string }) => {
      const { error } = await supabase
        .from('fire_quotes')
        .insert({ user_id: user!.id, quote, context: context || '', mood_record_id: mood_record_id || null });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fire-quotes'] }),
  });
}

export function useDeleteFireQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('fire_quotes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fire-quotes'] }),
  });
}

// Helpers
export function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getStreak(records: MoodRecord[]): number {
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  const today = getTodayStr();
  
  for (const rec of sorted) {
    if (rec.date === today && rec.status === 'calm') { streak++; continue; }
    if (rec.date === today && rec.status === 'mad') { return 0; }
    if (rec.status === 'calm') streak++;
    else break;
  }
  return streak;
}

export function getStats(records: MoodRecord[]) {
  const mad = records.filter((r) => r.status === 'mad').length;
  const calm = records.filter((r) => r.status === 'calm').length;
  const total = mad + calm || 1;
  return {
    pie: { mad: Math.round((mad / total) * 100), calm: Math.round((calm / total) * 100) },
    bars: [
      { label: "暴躁", value: Math.round(mad * 0.4) || 0 },
      { label: "不爽", value: Math.round(mad * 0.6) || 0 },
      { label: "还行", value: Math.round(calm * 0.6) || 0 },
      { label: "佛系", value: Math.round(calm * 0.4) || 0 },
    ],
  };
}
