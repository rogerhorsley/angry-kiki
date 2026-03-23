import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setSuccess('注册成功！请检查邮箱确认。');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background bg-dot-paper flex items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-full border-[3px] border-border-heavy bg-primary/10 flex items-center justify-center shadow-sticker mb-4">
            <Flame className="w-10 h-10 text-primary" fill="currentColor" />
          </div>
          <h1 className="text-3xl font-black text-foreground">Kiki</h1>
          <p className="text-muted-foreground font-bold text-sm mt-1">你今天发火了吗？</p>
        </div>

        {/* Form card */}
        <div className="bg-card rounded-3xl border-[3px] border-border-heavy shadow-sticker p-6">
          <h2 className="text-xl font-black mb-4">{isLogin ? '登录' : '注册'}</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="邮箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl border-2 border-border-heavy bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium"
            />
            <input
              type="password"
              placeholder="密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 rounded-2xl border-2 border-border-heavy bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium"
            />

            {error && <p className="text-primary text-sm font-bold">{error}</p>}
            {success && <p className="text-secondary text-sm font-bold">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-full border-2 border-border-heavy bg-primary text-primary-foreground font-black text-base shadow-sticker-sm active:shadow-none active:translate-y-[2px] transition-all disabled:opacity-50"
            >
              {loading ? '...' : isLogin ? '登录 🔥' : '注册 ✨'}
            </button>
          </form>

          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}
            className="w-full mt-4 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            {isLogin ? '没有账号？去注册' : '已有账号？去登录'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
