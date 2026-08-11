import { useRef, useState, useEffect, useCallback } from 'react';
import { Minimize2, Maximize2, Loader2, Gauge, Zap, Activity, TrendingUp } from 'lucide-react';

type LoadState = 'idle' | 'loading' | 'loaded';

export default function Cockpit() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // 初始 idle：先渲染骨架屏，延迟挂载 iframe，避免阻塞页面首次响应
  const [loadState, setLoadState] = useState<LoadState>('idle');

  const toggleFullscreen = () => {
    setIsFullscreen(prev => !prev);
  };

  const handleIframeLoad = useCallback(() => {
    setLoadState('loaded');
  }, []);

  // 进入页面后用 requestIdleCallback / setTimeout 延迟挂载 iframe，让骨架屏先绘制
  useEffect(() => {
    const start = () => setLoadState('loading');
    const ric = (window as any).requestIdleCallback as ((cb: () => void) => number) | undefined;
    if (ric) {
      const handle = ric(start);
      return () => (window as any).cancelIdleCallback?.(handle);
    }
    const t = setTimeout(start, 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showIframe = loadState !== 'idle';
  const isLoading = loadState === 'loading';

  return (
    <div
      className={`relative ${
        isFullscreen
          ? 'fixed inset-0 z-50 bg-black'
          : 'bg-gray-50'
      }`}
      style={isFullscreen ? {} : { height: 'calc(100vh - 64px)' }}
    >
      {/* 加载骨架屏：idle 和 loading 状态都显示 */}
      {loadState !== 'loaded' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0a1a3a] via-[#0d2358] to-[#10469c] text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="relative">
              {isLoading ? (
                <Loader2 className="w-12 h-12 animate-spin text-cyan-300" />
              ) : (
                <Gauge className="w-12 h-12 text-cyan-300" />
              )}
              <div className="absolute inset-0 blur-xl bg-cyan-400/30 rounded-full" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-wide">能源驾驶舱</h2>
              <p className="text-sm text-cyan-200/70 mt-1">
                {isLoading ? '正在加载可视化资源…' : '准备加载…'}
              </p>
            </div>
          </div>

          {/* 装饰性指标卡片骨架 */}
          <div className="grid grid-cols-4 gap-4 max-w-3xl w-full px-6">
            {[
              { icon: Zap, label: '实时功率', color: 'text-yellow-300' },
              { icon: Activity, label: '能耗监测', color: 'text-green-300' },
              { icon: TrendingUp, label: '能耗趋势', color: 'text-blue-300' },
              { icon: Gauge, label: '设备状态', color: 'text-purple-300' },
            ].map(({ icon: Icon, label, color }, i) => (
              <div
                key={i}
                className="bg-white/10 backdrop-blur rounded-lg p-4 border border-white/10 animate-pulse"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                <Icon className={`w-6 h-6 ${color} mb-2`} />
                <div className="h-3 w-2/3 bg-white/20 rounded mb-2" />
                <div className="h-2 w-1/2 bg-white/10 rounded" />
                <div className="text-[10px] text-white/50 mt-2">{label}</div>
              </div>
            ))}
          </div>

          {/* 进度条 */}
          {isLoading && (
            <div className="mt-8 w-64 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full"
                style={{ animation: 'cockpit-loading 1.8s ease-in-out infinite' }}
              />
            </div>
          )}

          <style>{`
            @keyframes cockpit-loading {
              0% { transform: translateX(-100%); width: 30%; }
              50% { transform: translateX(50%); width: 60%; }
              100% { transform: translateX(300%); width: 30%; }
            }
          `}</style>
        </div>
      )}

      {/* 退出全屏按钮 */}
      {isFullscreen && loadState === 'loaded' && (
        <button
          onClick={toggleFullscreen}
          className="absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors backdrop-blur"
        >
          <Minimize2 size={16} />
          <span>退出全屏</span>
        </button>
      )}

      {/* 全屏切换按钮（非全屏时显示） */}
      {!isFullscreen && loadState === 'loaded' && (
        <button
          onClick={toggleFullscreen}
          className="absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 bg-white/90 text-gray-700 rounded-lg hover:bg-white transition-colors shadow-md backdrop-blur"
        >
          <Maximize2 size={16} />
          <span>全屏</span>
        </button>
      )}

      {/* iframe：延迟挂载，加载完成后淡入 */}
      {showIframe && (
        <iframe
          ref={iframeRef}
          src="/cockpit/主页.html"
          title="能源驾驶舱"
          loading="lazy"
          onLoad={handleIframeLoad}
          className={`w-full border-0 transition-opacity duration-500 ${
            loadState === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            height: isFullscreen ? '100vh' : '100%',
          }}
          allow="fullscreen"
        />
      )}
    </div>
  );
}
