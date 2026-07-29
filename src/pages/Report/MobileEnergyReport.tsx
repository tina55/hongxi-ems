import { useState, useMemo } from 'react';
import { Search, Download, Calendar, ChevronRight } from 'lucide-react';

const nodeAttributes = [
  { value: 'all', label: '全部' },
  { value: 'factory', label: '厂区' },
  { value: 'workshop', label: '车间' },
  { value: 'area', label: '区域' },
  { value: 'equipment', label: '设备' },
  { value: 'meter', label: '仪表' },
];

const dateTypes = [
  { value: 'day', label: '日' },
  { value: 'month', label: '月' },
];

interface ReportData {
  date: string;
  nodeName: string;
  nodeAttribute: string;
  startTime: string;
  startValue: number;
  endTime: string;
  endValue: number;
  diff: number;
}

const reportData: ReportData[] = [
  // 厂区
  { date: '2026/3/27', nodeName: '宏奥厂区', nodeAttribute: '厂区', startTime: '2026-03-27 00:00', startValue: 3382434.3, endTime: '2026-03-27 24:00', endValue: 3393618.4, diff: 11184.1 },
  { date: '2026/3/28', nodeName: '宏奥厂区', nodeAttribute: '厂区', startTime: '2026-03-28 00:00', startValue: 3393618.4, endTime: '2026-03-28 24:00', endValue: 3405628.9, diff: 12010.5 },
  { date: '2026/3/29', nodeName: '宏奥厂区', nodeAttribute: '厂区', startTime: '2026-03-29 00:00', startValue: 3405628.9, endTime: '2026-03-29 24:00', endValue: 3405628.9, diff: 0 },
  { date: '2026/3/30', nodeName: '宏奥厂区', nodeAttribute: '厂区', startTime: '2026-03-30 00:00', startValue: 3405628.9, endTime: '2026-03-30 24:00', endValue: 3416890.2, diff: 11261.3 },
  // 5个车间 - 3/27
  { date: '2026/3/27', nodeName: '数控车间', nodeAttribute: '车间', startTime: '2026-03-27 00:00', startValue: 3382434.3, endTime: '2026-03-27 24:00', endValue: 3393618.4, diff: 11184.1 },
  { date: '2026/3/27', nodeName: '冲压车间', nodeAttribute: '车间', startTime: '2026-03-27 00:00', startValue: 3412567.8, endTime: '2026-03-27 24:00', endValue: 3425678.9, diff: 13111.1 },
  { date: '2026/3/27', nodeName: '集成车间', nodeAttribute: '车间', startTime: '2026-03-27 00:00', startValue: 1256789.2, endTime: '2026-03-27 24:00', endValue: 1265432.1, diff: 8642.9 },
  { date: '2026/3/27', nodeName: '涂装车间', nodeAttribute: '车间', startTime: '2026-03-27 00:00', startValue: 856234.5, endTime: '2026-03-27 24:00', endValue: 862345.6, diff: 6111.1 },
  { date: '2026/3/27', nodeName: 'V80车间', nodeAttribute: '车间', startTime: '2026-03-27 00:00', startValue: 156234.5, endTime: '2026-03-27 24:00', endValue: 158234.6, diff: 2000.1 },
  // 5个车间 - 3/28
  { date: '2026/3/28', nodeName: '数控车间', nodeAttribute: '车间', startTime: '2026-03-28 00:00', startValue: 3393618.4, endTime: '2026-03-28 24:00', endValue: 3405628.9, diff: 12010.5 },
  { date: '2026/3/28', nodeName: '冲压车间', nodeAttribute: '车间', startTime: '2026-03-28 00:00', startValue: 3425678.9, endTime: '2026-03-28 24:00', endValue: 3438901.2, diff: 13222.3 },
  { date: '2026/3/28', nodeName: '集成车间', nodeAttribute: '车间', startTime: '2026-03-28 00:00', startValue: 1265432.1, endTime: '2026-03-28 24:00', endValue: 1274567.8, diff: 9135.7 },
  { date: '2026/3/28', nodeName: '涂装车间', nodeAttribute: '车间', startTime: '2026-03-28 00:00', startValue: 862345.6, endTime: '2026-03-28 24:00', endValue: 868567.8, diff: 6222.2 },
  { date: '2026/3/28', nodeName: 'V80车间', nodeAttribute: '车间', startTime: '2026-03-28 00:00', startValue: 158234.6, endTime: '2026-03-28 24:00', endValue: 160567.8, diff: 2333.2 },
  // 5个车间 - 3/29
  { date: '2026/3/29', nodeName: '数控车间', nodeAttribute: '车间', startTime: '2026-03-29 00:00', startValue: 3405628.9, endTime: '2026-03-29 24:00', endValue: 3405628.9, diff: 0 },
  { date: '2026/3/29', nodeName: '冲压车间', nodeAttribute: '车间', startTime: '2026-03-29 00:00', startValue: 3438901.2, endTime: '2026-03-29 24:00', endValue: 3438901.2, diff: 0 },
  { date: '2026/3/29', nodeName: '集成车间', nodeAttribute: '车间', startTime: '2026-03-29 00:00', startValue: 1274567.8, endTime: '2026-03-29 24:00', endValue: 1274567.8, diff: 0 },
  { date: '2026/3/29', nodeName: '涂装车间', nodeAttribute: '车间', startTime: '2026-03-29 00:00', startValue: 868567.8, endTime: '2026-03-29 24:00', endValue: 868567.8, diff: 0 },
  { date: '2026/3/29', nodeName: 'V80车间', nodeAttribute: '车间', startTime: '2026-03-29 00:00', startValue: 160567.8, endTime: '2026-03-29 24:00', endValue: 160567.8, diff: 0 },
  // 5个车间 - 3/30
  { date: '2026/3/30', nodeName: '数控车间', nodeAttribute: '车间', startTime: '2026-03-30 00:00', startValue: 3405628.9, endTime: '2026-03-30 24:00', endValue: 3416890.2, diff: 11261.3 },
  { date: '2026/3/30', nodeName: '冲压车间', nodeAttribute: '车间', startTime: '2026-03-30 00:00', startValue: 3438901.2, endTime: '2026-03-30 24:00', endValue: 3451234.5, diff: 12333.3 },
  { date: '2026/3/30', nodeName: '集成车间', nodeAttribute: '车间', startTime: '2026-03-30 00:00', startValue: 1274567.8, endTime: '2026-03-30 24:00', endValue: 1283456.7, diff: 8888.9 },
  { date: '2026/3/30', nodeName: '涂装车间', nodeAttribute: '车间', startTime: '2026-03-30 00:00', startValue: 868567.8, endTime: '2026-03-30 24:00', endValue: 874321.5, diff: 5753.7 },
  { date: '2026/3/30', nodeName: 'V80车间', nodeAttribute: '车间', startTime: '2026-03-30 00:00', startValue: 160567.8, endTime: '2026-03-30 24:00', endValue: 162345.6, diff: 1777.8 },
  // 其他
  { date: '2026/3/27', nodeName: '底漆线体', nodeAttribute: '区域', startTime: '2026-03-27 00:00', startValue: 1256789.2, endTime: '2026-03-27 24:00', endValue: 1265432.1, diff: 8642.9 },
  { date: '2026/3/28', nodeName: '底漆线体', nodeAttribute: '区域', startTime: '2026-03-28 00:00', startValue: 1265432.1, endTime: '2026-03-28 24:00', endValue: 1274567.8, diff: 9135.7 },
  { date: '2026/3/29', nodeName: '底漆线体', nodeAttribute: '区域', startTime: '2026-03-29 00:00', startValue: 1274567.8, endTime: '2026-03-29 24:00', endValue: 1274567.8, diff: 0 },
  { date: '2026/3/30', nodeName: '底漆线体', nodeAttribute: '区域', startTime: '2026-03-30 00:00', startValue: 1274567.8, endTime: '2026-03-30 24:00', endValue: 1283456.7, diff: 8888.9 },
  { date: '2026/3/27', nodeName: '大冲区', nodeAttribute: '设备', startTime: '2026-03-27 00:00', startValue: 856234.5, endTime: '2026-03-27 24:00', endValue: 862345.6, diff: 6111.1 },
  { date: '2026/3/28', nodeName: '大冲区', nodeAttribute: '设备', startTime: '2026-03-28 00:00', startValue: 862345.6, endTime: '2026-03-28 24:00', endValue: 868567.8, diff: 6222.2 },
  { date: '2026/3/29', nodeName: '大冲区', nodeAttribute: '设备', startTime: '2026-03-29 00:00', startValue: 868567.8, endTime: '2026-03-29 24:00', endValue: 868567.8, diff: 0 },
  { date: '2026/3/30', nodeName: '大冲区', nodeAttribute: '设备', startTime: '2026-03-30 00:00', startValue: 868567.8, endTime: '2026-03-30 24:00', endValue: 874321.5, diff: 5753.7 },
  { date: '2026/3/27', nodeName: 'SCDL-001电表', nodeAttribute: '仪表', startTime: '2026-03-27 00:00', startValue: 156234.5, endTime: '2026-03-27 24:00', endValue: 158234.6, diff: 2000.1 },
  { date: '2026/3/28', nodeName: 'SCDL-001电表', nodeAttribute: '仪表', startTime: '2026-03-28 00:00', startValue: 158234.6, endTime: '2026-03-28 24:00', endValue: 160567.8, diff: 2333.2 },
  { date: '2026/3/29', nodeName: 'SCDL-001电表', nodeAttribute: '仪表', startTime: '2026-03-29 00:00', startValue: 160567.8, endTime: '2026-03-29 24:00', endValue: 160567.8, diff: 0 },
  { date: '2026/3/30', nodeName: 'SCDL-001电表', nodeAttribute: '仪表', startTime: '2026-03-30 00:00', startValue: 160567.8, endTime: '2026-03-30 24:00', endValue: 162345.6, diff: 1777.8 },
];

const energyTypes = [
  { key: 'electric', label: '电', unit: 'kW\u00b7h', color: '#3b82f6', ratio: 1 },
  { key: 'water', label: '水', unit: 'm\u00b3', color: '#10b981', ratio: 0.0005 },
  { key: 'compressedAir', label: '压缩空气', unit: 'm\u00b3', color: '#06b6d4', ratio: 0.0045 },
  { key: 'gas', label: '天然气', unit: 'm\u00b3', color: '#f59e0b', ratio: 0.0025 },
  { key: 'co2', label: 'CO\u2082', unit: 'kg', color: '#ef4444', ratio: 0.000037 },
];

const attributeColorMap: Record<string, string> = {
  '厂区': '#10469c',
  '车间': '#3b82f6',
  '区域': '#10b981',
  '设备': '#f59e0b',
  '仪表': '#8b5cf6',
};

export default function MobileEnergyReport() {
  const [selectedNodeAttribute, setSelectedNodeAttribute] = useState('workshop');
  const [selectedDateType, setSelectedDateType] = useState('day');
  const [selectedDate, setSelectedDate] = useState('2026-03-27');
  const [selectedEnergyType, setSelectedEnergyType] = useState('electric');

  const filteredData = useMemo(() => {
    let result = reportData;
    if (selectedNodeAttribute !== 'all') {
      const targetAttr = nodeAttributes.find(a => a.value === selectedNodeAttribute)?.label;
      result = result.filter(item => item.nodeAttribute === targetAttr);
    }
    if (selectedDate) {
      const dateStr = selectedDate.replace(/-/g, '/').replace(/\/0/g, '/');
      result = result.filter(item => item.date === dateStr);
    }
    return result;
  }, [selectedNodeAttribute, selectedDate]);

  const currentEnergy = energyTypes.find(e => e.key === selectedEnergyType)!;

  const formatNumber = (num: number) => {
    return num.toLocaleString('zh-CN', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  };

  const totalConsumption = useMemo(() => {
    return filteredData.reduce((sum, item) => sum + item.diff * currentEnergy.ratio, 0);
  }, [filteredData, currentEnergy.ratio]);

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto">
      {/* Header bar */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-800">用能报表</h1>
        <button
          onClick={() => console.log('导出')}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#10469c] rounded-md hover:bg-[#0d3a80] transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          导出
        </button>
      </div>

      {/* Filter area */}
      <div className="px-3 pt-3 pb-2 bg-white">
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedNodeAttribute}
            onChange={(e) => setSelectedNodeAttribute(e.target.value)}
            className="px-2 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] bg-white"
          >
            {nodeAttributes.map(attr => (
              <option key={attr.value} value={attr.value}>{attr.label}</option>
            ))}
          </select>

          <select
            value={selectedDateType}
            onChange={(e) => setSelectedDateType(e.target.value)}
            className="px-2 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] bg-white"
          >
            {dateTypes.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-1 flex-1 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <input
              type={selectedDateType === 'day' ? 'date' : 'month'}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2 py-1.5 text-xs border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] bg-white min-w-0"
            />
          </div>

          <button
            onClick={() => console.log('查询')}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#10469c] rounded-md hover:bg-[#0d3a80] transition-colors flex-shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            查询
          </button>
        </div>
      </div>

      {/* Energy type overview cards */}
      <div className="px-3 pt-2 pb-1">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {energyTypes.map(et => {
            const isSelected = selectedEnergyType === et.key;
            const total = filteredData.reduce((sum, item) => sum + item.diff * et.ratio, 0);
            return (
              <button
                key={et.key}
                onClick={() => setSelectedEnergyType(et.key)}
                className={`flex-shrink-0 flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 transition-all`}
                style={{
                  width: '80px',
                  borderColor: isSelected ? et.color : '#e5e7eb',
                  boxShadow: isSelected ? `0 2px 8px ${et.color}33` : '0 1px 2px rgba(0,0,0,0.05)',
                  borderBottomWidth: isSelected ? '3px' : '1px',
                }}
              >
                <div className="flex items-center gap-1 mb-1">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: et.color }}
                  />
                  <span className="text-xs text-gray-700 font-medium leading-none">{et.label}</span>
                </div>
                <span
                  className="text-sm font-bold leading-tight"
                  style={{ color: isSelected ? et.color : '#374151' }}
                >
                  {total >= 1000 ? `${(total / 1000).toFixed(1)}k` : formatNumber(total)}
                </span>
                <span className="text-[10px] text-gray-400 leading-tight">{et.unit}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Total consumption summary */}
      <div className="px-3 pb-2">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-3 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: currentEnergy.color }} />
            <span className="text-xs text-gray-500">{currentEnergy.label}总消耗</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-base font-bold" style={{ color: currentEnergy.color }}>
              {formatNumber(totalConsumption)}
            </span>
            <span className="text-xs text-gray-400">{currentEnergy.unit}</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
          </div>
        </div>
      </div>

      {/* Node data cards */}
      <div className="px-3 pb-6 space-y-2.5">
        {filteredData.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <span className="text-sm text-gray-400">暂无数据</span>
          </div>
        ) : (
          filteredData.map((row, idx) => {
            const attrColor = attributeColorMap[row.nodeAttribute] || '#6b7280';
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
              >
                {/* Card header */}
                <div className="flex items-center justify-between px-3 pt-3 pb-2">
                  <span className="text-sm font-bold text-gray-800">{row.nodeName}</span>
                  <span
                    className="text-[10px] font-medium px-1.5 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: attrColor }}
                  >
                    {row.nodeAttribute}
                  </span>
                </div>

                {/* Data rows */}
                <div className="px-3 pb-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">起始读数</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs text-gray-600 font-mono">
                        {formatNumber(row.startValue * currentEnergy.ratio)}
                      </span>
                      <span className="text-[10px] text-gray-400">{currentEnergy.unit}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">结束读数</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs text-gray-600 font-mono">
                        {formatNumber(row.endValue * currentEnergy.ratio)}
                      </span>
                      <span className="text-[10px] text-gray-400">{currentEnergy.unit}</span>
                    </div>
                  </div>
                  {/* Consumption - highlighted row */}
                  <div
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 -mx-0.5"
                    style={{ backgroundColor: `${currentEnergy.color}0d` }}
                  >
                    <span className="text-xs font-medium" style={{ color: currentEnergy.color }}>
                      消耗量
                    </span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-bold font-mono" style={{ color: currentEnergy.color }}>
                        {formatNumber(row.diff * currentEnergy.ratio)}
                      </span>
                      <span className="text-[10px]" style={{ color: `${currentEnergy.color}99` }}>
                        {currentEnergy.unit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
