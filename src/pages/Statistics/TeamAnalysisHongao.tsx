import { useState, useMemo } from 'react';
import { Search, BarChart3, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';

const energyTypes = [
  { value: 'electric', label: '电', unit: 'kWh' },
  { value: 'water', label: '水', unit: 'm³' },
  { value: 'gas', label: '天然气', unit: 'm³' },
  { value: 'air', label: '压缩空气', unit: 'm³' },
  { value: 'co2', label: '二氧化碳', unit: 'kg' },
  { value: 'argon', label: '氩气', unit: 'm³' },
  { value: 'heat', label: '热量', unit: 'GJ' },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#ef4444'];

interface TeamRow {
  id: string;
  node: string;
  teamName: string;
  dayShift: number;
  nightShift: number | null;
}

const generateData = (): TeamRow[] => {
  const rows: TeamRow[] = [];

  rows.push({
    id: 'coating',
    node: '涂装车间',
    teamName: '涂装班组',
    dayShift: Math.floor(8000 + Math.random() * 4000),
    nightShift: null,
  });

  const stampingTeams = ['模修', '下料', '大冲甲', '大冲乙', '小冲甲', '小冲乙'];
  stampingTeams.forEach((name, idx) => {
    rows.push({
      id: `stamping-${idx}`,
      node: '冲压车间',
      teamName: name,
      dayShift: Math.floor(5000 + Math.random() * 5000 + idx * 300),
      nightShift: Math.floor(2000 + Math.random() * 3000 + idx * 200),
    });
  });

  const cncTeams = ['CNC甲', 'CNC乙', 'CNC丙'];
  cncTeams.forEach((name, idx) => {
    rows.push({
      id: `cnc-${idx}`,
      node: '数控车间',
      teamName: name,
      dayShift: Math.floor(6000 + Math.random() * 4000 + idx * 200),
      nightShift: Math.floor(3000 + Math.random() * 3000 + idx * 150),
    });
  });

  return rows;
};

export default function TeamAnalysisHongao() {
  const [selectedEnergy, setSelectedEnergy] = useState('electric');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [tableData, setTableData] = useState<TeamRow[]>(generateData);
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');

  const currentEnergyType = energyTypes.find((e) => e.value === selectedEnergy) || energyTypes[0];

  const handleSearch = () => {
    setTableData(generateData());
  };

  const dayTotal = tableData.reduce((sum, row) => sum + row.dayShift, 0);
  const nightTotal = tableData.reduce((sum, row) => sum + (row.nightShift || 0), 0);
  const grandTotal = dayTotal + nightTotal;

  const dayShiftCount = tableData.filter(row => row.dayShift > 0).length;
  const nightShiftCount = tableData.filter(row => row.nightShift !== null && row.nightShift > 0).length;

  const avgDayShift = dayShiftCount > 0 ? Math.round(dayTotal / dayShiftCount) : 0;
  const avgNightShift = nightShiftCount > 0 ? Math.round(nightTotal / nightShiftCount) : 0;

  const barChartData = useMemo(() => {
    return tableData.map(row => ({
      name: row.teamName,
      白班: row.dayShift,
      夜班: row.nightShift || 0,
    }));
  }, [tableData]);

  const pieChartData = useMemo(() => {
    return tableData.map(row => ({
      name: row.teamName,
      value: row.dayShift + (row.nightShift || 0),
    }));
  }, [tableData]);

  const shiftPieData = useMemo(() => {
    return [
      { name: '白班', value: dayTotal },
      { name: '夜班', value: nightTotal },
    ];
  }, [dayTotal, nightTotal]);

  const nodesData = useMemo(() => {
    const nodes: Record<string, { day: number; night: number }> = {};
    tableData.forEach(row => {
      if (!nodes[row.node]) {
        nodes[row.node] = { day: 0, night: 0 };
      }
      nodes[row.node].day += row.dayShift;
      nodes[row.node].night += row.nightShift || 0;
    });
    return Object.entries(nodes).map(([name, data]) => ({
      name,
      白班: data.day,
      夜班: data.night,
    }));
  }, [tableData]);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-800">班组分析（宏奥）</h1>
            <p className="text-sm text-gray-500 mt-1">按班组统计能耗数据</p>
          </div>
          <div className="text-sm text-gray-400">{new Date().toLocaleString('zh-CN')}</div>
        </div>

        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">能源类型:</label>
            <select
              value={selectedEnergy}
              onChange={(e) => setSelectedEnergy(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30 bg-white"
            >
              {energyTypes.map((energy) => (
                <option key={energy.value} value={energy.value}>
                  {energy.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">日期:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30"
            />
            <span className="text-gray-400">~</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30"
            />
          </div>

          <button
            onClick={handleSearch}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#10469c] rounded-md hover:bg-[#0d3a80] transition-colors"
          >
            <Search className="w-4 h-4" />
            查询
          </button>
        </div>

        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              viewMode === 'table'
                ? 'bg-[#10469c] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            数据表格
          </button>
          <button
            onClick={() => setViewMode('chart')}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
              viewMode === 'chart'
                ? 'bg-[#10469c] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            图表分析
          </button>
        </div>

        {viewMode === 'table' && (
          <>
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="text-xs text-blue-600">白班合计</span>
                </div>
                <div className="text-xl font-bold text-blue-700">
                  {dayTotal.toLocaleString()}
                </div>
                <div className="text-xs text-blue-500 mt-1">{currentEnergyType.unit}</div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs text-green-600">夜班合计</span>
                </div>
                <div className="text-xl font-bold text-green-700">
                  {nightTotal.toLocaleString()}
                </div>
                <div className="text-xs text-green-500 mt-1">{currentEnergyType.unit}</div>
              </div>

              <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-4 border border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="text-xs text-amber-600">总能耗</span>
                </div>
                <div className="text-xl font-bold text-amber-700">
                  {grandTotal.toLocaleString()}
                </div>
                <div className="text-xs text-amber-500 mt-1">{currentEnergyType.unit}</div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-purple-500" />
                  <span className="text-xs text-purple-600">班组数量</span>
                </div>
                <div className="text-xl font-bold text-purple-700">
                  {tableData.length}
                </div>
                <div className="text-xs text-purple-500 mt-1">个班组</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#2c5bb5]">
                    <th className="px-4 py-3 text-left font-semibold text-white rounded-tl-lg">用能节点</th>
                    <th className="px-4 py-3 text-left font-semibold text-white">班组名称</th>
                    <th className="px-4 py-3 text-center font-semibold text-white">白班</th>
                    <th className="px-4 py-3 text-center font-semibold text-white">夜班</th>
                    <th className="px-4 py-3 text-center font-semibold text-white">合计</th>
                    <th className="px-4 py-3 text-center font-semibold text-white rounded-tr-lg">占比</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, idx) => {
                    const rowTotal = row.dayShift + (row.nightShift || 0);
                    const percentage = grandTotal > 0 ? ((rowTotal / grandTotal) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={row.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-4 py-3 text-gray-700">{row.node}</td>
                        <td className="px-4 py-3 text-gray-800 font-medium">{row.teamName}</td>
                        <td className="px-4 py-3 text-center font-mono text-gray-800">
                          {row.dayShift.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-center font-mono text-gray-400">
                          {row.nightShift !== null ? row.nightShift.toLocaleString() : '--'}
                        </td>
                        <td className="px-4 py-3 text-center font-mono font-semibold text-[#10469c]">
                          {rowTotal.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-center text-gray-600">
                          {percentage}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between flex-wrap gap-4">
              <div className="text-xs text-gray-400">
                单位: {currentEnergyType.unit} | 白班合计: {dayTotal.toLocaleString()} {currentEnergyType.unit} | 夜班合计: {nightTotal.toLocaleString()} {currentEnergyType.unit} | 总计: {grandTotal.toLocaleString()} {currentEnergyType.unit}
              </div>
              <div className="text-xs text-gray-400">
                白班平均: {avgDayShift.toLocaleString()} {currentEnergyType.unit} | 夜班平均: {avgNightShift.toLocaleString()} {currentEnergyType.unit}
              </div>
            </div>
          </>
        )}

        {viewMode === 'chart' && (
          <>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <PieChartIcon className="w-4 h-4 text-[#10469c]" />
                  <span className="text-sm font-medium text-gray-700">班次能耗占比</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPieChart>
                    <Pie
                      data={shiftPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      nameKey="name"
                    >
                      <Cell fill="#3b82f6" />
                      <Cell fill="#10b981" />
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        color: '#374151',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      }}
                      formatter={(value: number) => [`${value.toLocaleString()} ${currentEnergyType.unit}`, '']}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <PieChartIcon className="w-4 h-4 text-[#10469c]" />
                  <span className="text-sm font-medium text-gray-700">班组能耗占比</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      fill="#8884d8"
                      paddingAngle={3}
                      dataKey="value"
                      nameKey="name"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        color: '#374151',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      }}
                      formatter={(value: number) => [`${value.toLocaleString()} ${currentEnergyType.unit}`, '']}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-[#10469c]" />
                <span className="text-sm font-medium text-gray-700">各班组白班/夜班能耗对比</span>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={60} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      color: '#374151',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                    formatter={(value: number) => [`${value.toLocaleString()} ${currentEnergyType.unit}`, '']}
                  />
                  <Legend />
                  <Bar dataKey="白班" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="夜班" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-4 h-4 text-[#10469c]" />
                <span className="text-sm font-medium text-gray-700">各车间白班/夜班能耗对比</span>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={nodesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      color: '#374151',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                    formatter={(value: number) => [`${value.toLocaleString()} ${currentEnergyType.unit}`, '']}
                  />
                  <Legend />
                  <Bar dataKey="白班" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="夜班" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
