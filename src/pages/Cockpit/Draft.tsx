import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Download } from 'lucide-react';
import { useState } from 'react';
import designImage from '@/assets/cockpit-design.png';

export default function CockpitDraft() {
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.25, 3));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.25, 0.25));
  const handleReset = () => setZoom(1);
  const toggleFullscreen = () => setIsFullscreen(v => !v);

  const containerClass = isFullscreen
    ? 'fixed inset-0 z-50 bg-black flex flex-col'
    : 'bg-gray-100 flex flex-col h-full';

  return (
    <div className={containerClass}>
      {/* 工具栏 */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-gray-800">能源驾驶舱 - 设计稿</h1>
          <span className="text-xs text-gray-400 px-2 py-0.5 bg-gray-100 rounded">原型图</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-sm text-gray-500 w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
            title="放大"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
            title="重置"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-gray-200 mx-1" />
          <a
            href={designImage}
            download="能源驾驶舱-设计稿.png"
            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
            title="下载图片"
          >
            <Download className="w-4 h-4" />
          </a>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors"
            title="全屏"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 图片展示区 */}
      <div className="flex-1 overflow-auto flex items-start justify-center p-6 bg-[#1a1a2e]">
        <img
          src={designImage}
          alt="能源驾驶舱设计稿"
          className="shadow-2xl transition-transform duration-200"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          draggable={false}
        />
      </div>
    </div>
  );
}
