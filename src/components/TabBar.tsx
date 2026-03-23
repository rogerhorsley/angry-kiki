import { CheckCircle2, Calendar, BarChart3, Trophy, MessageCircle } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const tabs = [
  { id: '/', label: '签到', icon: CheckCircle2 },
  { id: '/calendar', label: '日历', icon: Calendar },
  { id: '/stats', label: '统计', icon: BarChart3 },
  { id: '/quotes', label: '语录', icon: MessageCircle },
  { id: '/achievements', label: '成就', icon: Trophy },
] as const;

export function TabBar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t-[3px] border-border-heavy pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-[60px] px-1">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center h-full gap-0.5 transition-transform active:scale-95 ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
              <span className={`text-[9px] ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
