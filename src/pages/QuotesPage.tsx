import { useState } from 'react';
import { Flame, Trash2, Plus, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFireQuotes, useAddFireQuote, useDeleteFireQuote } from '@/hooks/useMoodData';
import { TabBar } from '@/components/TabBar';

export default function QuotesPage() {
  const { data: quotes = [], isLoading } = useFireQuotes();
  const addQuote = useAddFireQuote();
  const deleteQuote = useDeleteFireQuote();
  const [showAdd, setShowAdd] = useState(false);
  const [newQuote, setNewQuote] = useState('');
  const [newContext, setNewContext] = useState('');

  const handleAdd = async () => {
    if (!newQuote.trim()) return;
    await addQuote.mutateAsync({ quote: newQuote, context: newContext });
    setNewQuote('');
    setNewContext('');
    setShowAdd(false);
  };

  return (
    <div className="relative min-h-screen bg-background bg-dot-paper">
      <main className="relative z-10 pt-12 pb-24 px-5 max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-black">发火语录 🔥</h1>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAdd(true)}
            className="w-10 h-10 rounded-full border-2 border-border-heavy bg-primary text-primary-foreground flex items-center justify-center shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all"
          >
            <Plus className="w-5 h-5" />
          </motion.button>
        </div>

        {isLoading ? (
          <div className="text-center text-muted-foreground py-20">加载中...</div>
        ) : quotes.length === 0 ? (
          <div className="text-center py-20">
            <MessageCircle className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="font-bold text-muted-foreground">还没有语录</p>
            <p className="text-sm text-muted-foreground mt-1">发火签到时的话会自动记录到这里</p>
          </div>
        ) : (
          <div className="space-y-3">
            {quotes.map((q, i) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-4 relative group"
                style={{ rotate: (i % 2 === 0 ? -1 : 1) }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 border-2 border-border-heavy flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Flame className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground text-sm leading-relaxed">"{q.quote}"</p>
                    {q.context && <p className="text-xs text-muted-foreground mt-1">— {q.context}</p>}
                    <p className="text-[10px] text-muted-foreground mt-2">
                      {new Date(q.created_at).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteQuote.mutate(q.id)}
                    className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-full bg-background border border-border-heavy flex items-center justify-center transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Add quote modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-sm flex items-end justify-center"
            onClick={() => setShowAdd(false)}>
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="w-full max-w-md bg-card border-t-4 border-border-heavy rounded-t-[32px] p-6"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">记录一句话 🔥</h2>
                <button onClick={() => setShowAdd(false)} className="w-8 h-8 rounded-full bg-background border-2 border-border-heavy flex items-center justify-center font-bold text-sm">✕</button>
              </div>
              <textarea autoFocus value={newQuote} onChange={(e) => setNewQuote(e.target.value)}
                placeholder="当时说了什么..."
                className="w-full h-20 p-4 rounded-2xl border-2 border-border-heavy bg-background text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" />
              <input value={newContext} onChange={(e) => setNewContext(e.target.value)}
                placeholder="什么场景？（可选）"
                className="w-full mt-3 px-4 py-3 rounded-2xl border-2 border-border-heavy bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm" />
              <button onClick={handleAdd} disabled={!newQuote.trim() || addQuote.isPending}
                className="w-full mt-4 py-3 rounded-full border-2 border-border-heavy bg-primary text-primary-foreground font-bold text-sm shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all disabled:opacity-50">
                {addQuote.isPending ? '保存中...' : '记下来！'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TabBar />
    </div>
  );
}
