import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Zap,
  Droplets,
  BarChart3,
  FileText,
  Settings,
  Bell,
  Shield,
  ChevronDown,
  ChevronRight,
  Folder,
  Server,
  Tag,
  MoreHorizontal,
  Monitor,
  Gauge,
  History,
  Smartphone,
  type LucideIcon
} from 'lucide-react';
import { useMenuStore } from '@/store/menuStore';
import { menuData } from '@/data/menuData';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Zap,
  Droplets,
  BarChart3,
  FileText,
  Settings,
  Bell,
  Shield,
  Folder,
  Server,
  Tag,
  MoreHorizontal,
  Monitor,
  Gauge,
  History,
  Smartphone,
  BarChart2: BarChart3,
  TrendingUp: BarChart3,
  Activity: Zap,
  LineChart: BarChart3,
  Users: Settings,
  Package: Settings,
  Cog: Settings,
  Edit3: Settings
};

function cn(...inputs: (string | undefined | boolean)[]) {
  return twMerge(clsx(inputs));
}

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { expandedMenuIds, toggleExpandMenu } = useMenuStore();

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  const isParentActive = (children?: { path: string }[]) => {
    if (!children) return false;
    return children.some(child => location.pathname.startsWith(child.path));
  };

  return (
    <aside className="w-56 bg-[#10469c] flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" fill="white" />
          </div>
          <span className="text-white font-bold text-base tracking-tight">能耗监测系统</span>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        <ul className="space-y-1">
          {menuData.map((menu) => {
            const hasChildren = menu.children && menu.children.length > 0;
            const isExpanded = expandedMenuIds.includes(menu.id);
            const active = isActive(menu.path);
            const parentActive = isParentActive(menu.children);

            if (!hasChildren) {
              return (
                <li key={menu.id}>
                  <button
                    onClick={() => navigate(menu.path)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                      active
                        ? 'bg-[#3462ab] text-white font-semibold shadow-md'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    {(() => {
                      const Icon = iconMap[menu.icon] || LayoutDashboard;
                      return <Icon className="w-[18px] h-[18px] flex-shrink-0" />;
                    })()}
                    <span className="font-medium">{menu.name}</span>
                  </button>
                </li>
              );
            }

            return (
              <li key={menu.id}>
                <button
                  onClick={() => toggleExpandMenu(menu.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                    parentActive
                      ? 'text-white bg-white/10'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  )}
                >
                  {(() => {
                    const Icon = iconMap[menu.icon] || LayoutDashboard;
                    return <Icon className="w-[18px] h-[18px] flex-shrink-0" />;
                  })()}
                  <span className="font-medium flex-1 text-left">{menu.name}</span>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                {isExpanded && (
                  <ul className="mt-1 ml-5 space-y-1 border-l border-white/10 pl-3">
                    {menu.children!.map((subMenu) => {
                      const subActive = isActive(subMenu.path);
                      return (
                        <li key={subMenu.id}>
                          <button
                            onClick={() => navigate(subMenu.path)}
                            className={cn(
                              'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all',
                              subActive
                                ? 'bg-[#3462ab] text-white font-semibold shadow-sm'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            )}
                          >
                            {(() => {
                              const SubIcon = iconMap[subMenu.icon || ''] || LayoutDashboard;
                              return <SubIcon className="w-4 h-4 flex-shrink-0" />;
                            })()}
                            <span>{subMenu.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-white/10">
        <div className="flex items-center gap-2.5 text-xs text-white/60">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white font-medium text-xs">
            管
          </div>
          <div>
            <div className="text-white font-medium">管理员</div>
            <div>admin@hongxi.com</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
