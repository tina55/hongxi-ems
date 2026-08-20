import { useRef, useState, useEffect, useCallback } from 'react';
import { Minimize2, Maximize2, Loader2, Smartphone } from 'lucide-react';

type LoadState = 'idle' | 'loading' | 'loaded';

export default function Mobile() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>('idle');

  const toggleFullscreen = () => {
    setIsFullscreen(prev => !prev);
  };

  const handleIframeLoad = useCallback(() => {
    setLoadState('loaded');
  }, []);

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

  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''} flex flex-col h-full`}>
      {!isFullscreen && (
        <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-[#10469c]" />
            <h1 className="text-base font-semibold text-gray-800">移动端原型</h1>
          </div>
          <button
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
            全屏
          </button>
        </div>
      )}
      {isFullscreen && (
        <button
          onClick={toggleFullscreen}
          className="fixed top-4 right-4 z-50 flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-700 bg-white border border-gray-200 rounded-md shadow-md hover:bg-gray-50 transition-colors"
        >
          <Minimize2 className="w-4 h-4" />
          退出全屏
        </button>
      )}

      <div className="flex-1 relative bg-gray-50 overflow-hidden">
        {loadState !== 'loaded' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gray-50">
            {loadState === 'idle' ? (
              <>
                <Smartphone className="w-12 h-12 text-gray-300" />
                <p className="text-sm text-gray-400">准备加载移动端原型…</p>
              </>
            ) : (
              <>
                <Loader2 className="w-8 h-8 text-[#10469c] animate-spin" />
                <p className="text-sm text-gray-400">正在加载移动端原型…</p>
              </>
            )}
          </div>
        )}
        {loadState === 'loading' && (
          <iframe
            ref={iframeRef}
            src="/mobile-prototype.html"
            title="移动端原型"
            onLoad={handleIframeLoad}
            className="w-full h-full border-0"
          />
        )}
        {loadState === 'loaded' && (
          <iframe
            ref={iframeRef}
            src="/mobile-prototype.html"
            title="移动端原型"
            className="w-full h-full border-0"
          />
        )}
      </div>
    </div>
  );
}
