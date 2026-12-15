import { useLocation } from 'react-router-dom';
import type { SyntheticEvent } from 'react';

/**
 * 报表管理原型：内嵌新版报表原型（哈希路由），按当前路由切换到对应的报表页面
 */
export default function ReportPrototype() {
  const { pathname } = useLocation();
  const subRoute = pathname.replace(/^\/report/, '') || '/energy';

  // 隐藏原型自带的侧边栏与子菜单，避免与系统框架重复，只保留页面内容
  const hidePrototypeChrome = (e: SyntheticEvent<HTMLIFrameElement>) => {
    const doc = e.currentTarget.contentDocument;
    if (!doc || doc.getElementById('report-prototype-chrome-style')) return;
    const style = doc.createElement('style');
    style.id = 'report-prototype-chrome-style';
    style.textContent = `
      aside { display: none !important; }
      .bg-white.border-b.border-gray-200.px-6.py-2.shadow-sm { display: none !important; }
    `;
    doc.head.appendChild(style);
  };

  return (
    <iframe
      src={`/report-prototype.html#/report${subRoute}`}
      title="报表原型"
      onLoad={hidePrototypeChrome}
      className="w-full border-0 block"
      style={{ height: 'calc(100vh - 57px)' }}
    />
  );
}
