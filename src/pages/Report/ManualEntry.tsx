import { useState, useRef } from 'react';
import { Plus, Save, Calendar, Trash2, Edit2, X, ChevronDown, Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface EntryData {
  id: string;
  date: string;
  energyType: string;
  location: string;
  meterReading: string;
  consumption: string;
}

const energyTypeOptions = [
  { value: 'gas', label: '天然气', unit: 'm³' },
];

const locationOptions = [
  { value: 'coating', label: '涂装车间' },
  { value: 'topcoat', label: '面漆线区' },
  { value: 'electrophoresis', label: '电泳区' },
];

const mockData: EntryData[] = [
  { id: '1', date: '2026-07-02', energyType: 'gas', location: 'coating', meterReading: '125680.5', consumption: '356.8' },
  { id: '2', date: '2026-07-02', energyType: 'gas', location: 'topcoat', meterReading: '126037.3', consumption: '385.2' },
  { id: '3', date: '2026-07-02', energyType: 'gas', location: 'electrophoresis', meterReading: '126422.5', consumption: '412.7' },
  { id: '4', date: '2026-07-01', energyType: 'gas', location: 'coating', meterReading: '126789.3', consumption: '398.1' },
  { id: '5', date: '2026-07-01', energyType: 'gas', location: 'topcoat', meterReading: '127156.8', consumption: '405.2' },
];

interface ModalState {
  show: boolean;
  isEdit: boolean;
  entry: EntryData;
}

interface ImportState {
  show: boolean;
  file: File | null;
  previewData: Array<{ row: number; date: string; energyType: string; location: string; meterReading: string; consumption: string; valid: boolean; errorMsg?: string }>;
  step: 'upload' | 'preview';
  importing: boolean;
}

const emptyEntry: EntryData = {
  id: '',
  date: '',
  energyType: 'gas',
  location: '',
  meterReading: '',
  consumption: ''
};

const emptyImport: ImportState = {
  show: false,
  file: null,
  previewData: [],
  step: 'upload',
  importing: false
};

export default function ManualEntry() {
  const [entries, setEntries] = useState<EntryData[]>(mockData);
  const [modalState, setModalState] = useState<ModalState>({
    show: false,
    isEdit: false,
    entry: { ...emptyEntry }
  });
  const [importState, setImportState] = useState<ImportState>({ ...emptyImport });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    setModalState({
      show: true,
      isEdit: false,
      entry: { ...emptyEntry }
    });
  };

  const handleEdit = (entry: EntryData) => {
    setModalState({
      show: true,
      isEdit: true,
      entry: { ...entry }
    });
  };

  const handleClose = () => {
    setModalState({
      show: false,
      isEdit: false,
      entry: { ...emptyEntry }
    });
  };

  const handleSave = () => {
    const { isEdit, entry } = modalState;

    if (!entry.date || !entry.energyType || !entry.location || !entry.meterReading || !entry.consumption) {
      alert('请填写完整信息');
      return;
    }

    if (isEdit) {
      setEntries(prev => prev.map(e => e.id === entry.id ? entry : e));
    } else {
      const newEntry: EntryData = {
        ...entry,
        id: Date.now().toString()
      };
      setEntries(prev => [...prev, newEntry]);
    }

    handleClose();
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这条记录吗？')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleInputChange = (field: keyof EntryData, value: string) => {
    setModalState(prev => ({
      ...prev,
      entry: { ...prev.entry, [field]: value }
    }));
  };

  const getEnergyLabel = (value: string) => {
    return energyTypeOptions.find(e => e.value === value)?.label || value;
  };

  const getEnergyUnit = (value: string) => {
    return energyTypeOptions.find(e => e.value === value)?.unit || '';
  };

  const getLocationLabel = (value: string) => {
    return locationOptions.find(l => l.value === value)?.label || value;
  };

  const getLocationValue = (label: string) => {
    return locationOptions.find(l => l.label === label)?.value || '';
  };

  const getEnergyValue = (label: string) => {
    return energyTypeOptions.find(e => e.label === label)?.value || '';
  };

  const handleDownloadTemplate = () => {
    const wsData = [
      ['日期', '能源类型', '区域位置', '今日读数', '日消耗量'],
      ['2026-07-02', '天然气', '涂装车间', '125680.5', '356.8'],
      ['2026-07-02', '天然气', '面漆线区', '126037.3', '385.2'],
      ['2026-07-02', '天然气', '电泳区', '126422.5', '412.7'],
      ['2026-07-01', '天然气', '涂装车间', '126789.3', '398.1'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '手工录入模板');
    XLSX.writeFile(wb, '手工录入模板.xlsx');
  };

  const handleImportClick = () => {
    setImportState({ ...emptyImport, show: true });
  };

  const handleImportClose = () => {
    setImportState({ ...emptyImport });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    parseAndPreview(file);
  };

  const parseAndPreview = (file: File) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<any>(sheet, { header: 1, defval: '' });

        const previewRows: ImportState['previewData'] = [];
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          if (!r || r.length === 0) continue;
          const date = String(r[0] || '').trim();
          const energyLabel = String(r[1] || '').trim();
          const locationLabel = String(r[2] || '').trim();
          const meterReading = String(r[3] || '').trim();
          const consumption = String(r[4] || '').trim();
          const energyValue = getEnergyValue(energyLabel);
          const locationValue = getLocationValue(locationLabel);
          const valid = date && energyValue && locationValue && meterReading && consumption;
          let errorMsg = '';
          if (!date) errorMsg = '缺少日期';
          else if (!energyValue) errorMsg = `能源类型"${energyLabel}"无效`;
          else if (!locationValue) errorMsg = `区域"${locationLabel}"无效`;
          else if (!meterReading) errorMsg = '缺少读数';
          else if (!consumption) errorMsg = '缺少消耗量';

          previewRows.push({
            row: i,
            date: parseDate(date),
            energyType: energyValue,
            location: locationValue,
            meterReading,
            consumption,
            valid,
            errorMsg
          });
        }

        setImportState(prev => ({
          ...prev,
          file,
          previewData: previewRows,
          step: 'preview'
        }));
      } catch {
        alert('文件解析失败，请确保上传的是有效的Excel文件');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const parseDate = (val: string): string => {
    if (!val) return '';
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toISOString().slice(0, 10);
    }
    return val;
  };

  const handleConfirmImport = () => {
    const validRows = importState.previewData.filter(r => r.valid);
    if (validRows.length === 0) {
      alert('没有可导入的有效数据');
      return;
    }
    setImportState(prev => ({ ...prev, importing: true }));
    const newEntries: EntryData[] = validRows.map(r => ({
      id: Date.now().toString() + '-' + r.row,
      date: r.date,
      energyType: r.energyType,
      location: r.location,
      meterReading: r.meterReading,
      consumption: r.consumption
    }));
    setTimeout(() => {
      setEntries(prev => [...prev, ...newEntries]);
      setImportState({ ...emptyImport });
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert(`成功导入 ${newEntries.length} 条记录`);
    }, 300);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-gray-800">手工录入（宏奥）</h1>
              <p className="text-sm text-gray-500 mt-1">录入能源每日数据</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleImportClick}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                <Upload className="w-4 h-4" />
                导入报表
              </button>
              <button
                onClick={handleAdd}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#10469c] rounded-md hover:bg-[#0d3a80] transition-colors"
              >
                <Plus className="w-4 h-4" />
                添加记录
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ backgroundColor: '#2c5bb5' }}>
                  <th className="px-4 py-3 text-center font-semibold text-white">序号</th>
                  <th className="px-4 py-3 text-center font-semibold text-white">日期</th>
                  <th className="px-4 py-3 text-center font-semibold text-white">能源类型</th>
                  <th className="px-4 py-3 text-center font-semibold text-white">区域位置</th>
                  <th className="px-4 py-3 text-center font-semibold text-white">今日读数</th>
                  <th className="px-4 py-3 text-center font-semibold text-white">日消耗量</th>
                  <th className="px-4 py-3 text-center font-semibold text-white">操作</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry, idx) => (
                  <tr key={entry.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-3 text-center text-gray-600">{idx + 1}</td>
                    <td className="px-4 py-3 text-center text-gray-800 font-medium">{entry.date}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-block px-2 py-0.5 text-xs bg-blue-50 text-blue-600 rounded">
                        {getEnergyLabel(entry.energyType)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-700">
                      {getLocationLabel(entry.location)}
                    </td>
                    <td className="px-4 py-3 text-center font-mono text-gray-800">{entry.meterReading} {getEnergyUnit(entry.energyType)}</td>
                    <td className="px-4 py-3 text-center font-mono text-gray-800">{entry.consumption} {getEnergyUnit(entry.energyType)}</td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(entry)}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-500 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-500 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalState.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={handleClose}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">
                {modalState.isEdit ? '编辑记录' : '新增记录'}
              </h2>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">日期</label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    value={modalState.entry.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">能源类型</label>
                <div className="relative">
                  <select
                    value={modalState.entry.energyType}
                    onChange={(e) => handleInputChange('energyType', e.target.value)}
                    className="w-full appearance-none px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30 pr-8 bg-white"
                  >
                    {energyTypeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}（{opt.unit}）
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">区域位置</label>
                <div className="relative">
                  <select
                    value={modalState.entry.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full appearance-none px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30 pr-8 bg-white"
                  >
                    <option value="">请选择区域位置</option>
                    {locationOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  今日读数 ({getEnergyUnit(modalState.entry.energyType)})
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={modalState.entry.meterReading}
                  onChange={(e) => handleInputChange('meterReading', e.target.value)}
                  placeholder="输入今日读数"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-[#10469c] focus:ring-1 focus:ring-[#10469c]/30"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#10469c] rounded-md hover:bg-[#0d3a80] transition-colors"
              >
                <Save className="w-4 h-4" />
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {importState.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={handleImportClose}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">导入报表</h2>
              <button onClick={handleImportClose} className="p-1.5 rounded-md hover:bg-gray-100 transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {importState.step === 'upload' ? (
                <div>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:border-[#10469c] transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-base font-medium text-gray-700 mb-1">点击上传Excel文件</p>
                    <p className="text-sm text-gray-500">支持 .xlsx / .xls 格式，或拖拽文件到此区域</p>
                    <p className="text-xs text-gray-400 mt-3">
                      表头：日期 / 能源类型 / 区域位置 / 今日读数 / 日消耗量
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={handleFileSelect}
                  />

                  <div className="mt-4 flex items-center justify-center">
                    <button
                      onClick={handleDownloadTemplate}
                      className="flex items-center gap-1.5 px-4 py-2 text-sm text-[#10469c] bg-[#10469c]/5 border border-[#10469c]/20 rounded-md hover:bg-[#10469c]/10 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      下载导入模板
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-gray-700">{importState.file?.name}</span>
                      <span className="text-gray-400">共 {importState.previewData.length} 条，</span>
                      <span className="text-green-600 font-medium">
                        {importState.previewData.filter(r => r.valid).length} 条有效
                      </span>
                      {importState.previewData.some(r => !r.valid) && (
                        <span className="text-red-500 font-medium">
                          {importState.previewData.filter(r => !r.valid).length} 条无效
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setImportState(prev => ({ ...prev, step: 'upload', file: null, previewData: [] }));
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="text-sm text-gray-500 hover:text-[#10469c] transition-colors"
                    >
                      重新选择文件
                    </button>
                  </div>

                  <div className="overflow-x-auto border border-gray-200 rounded-lg max-h-[400px]">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0">
                        <tr className="bg-gray-50">
                          <th className="px-3 py-2 text-center font-medium text-gray-600 w-12">行</th>
                          <th className="px-3 py-2 text-center font-medium text-gray-600">日期</th>
                          <th className="px-3 py-2 text-center font-medium text-gray-600">能源类型</th>
                          <th className="px-3 py-2 text-center font-medium text-gray-600">区域位置</th>
                          <th className="px-3 py-2 text-center font-medium text-gray-600">今日读数</th>
                          <th className="px-3 py-2 text-center font-medium text-gray-600">日消耗量</th>
                          <th className="px-3 py-2 text-center font-medium text-gray-600 w-20">状态</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importState.previewData.map((row) => (
                          <tr key={row.row} className={`border-t border-gray-100 ${row.valid ? '' : 'bg-red-50'}`}>
                            <td className="px-3 py-2 text-center text-gray-500">{row.row}</td>
                            <td className="px-3 py-2 text-center text-gray-800">{row.date}</td>
                            <td className="px-3 py-2 text-center text-gray-800">
                              {getEnergyLabel(row.energyType)}
                            </td>
                            <td className="px-3 py-2 text-center text-gray-800">
                              {getLocationLabel(row.location)}
                            </td>
                            <td className="px-3 py-2 text-center font-mono text-gray-800">{row.meterReading}</td>
                            <td className="px-3 py-2 text-center font-mono text-gray-800">{row.consumption}</td>
                            <td className="px-3 py-2 text-center">
                              {row.valid ? (
                                <span className="inline-flex items-center gap-1 text-green-600 text-xs">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  有效
                                </span>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-1 text-red-500 text-xs"
                                  title={row.errorMsg}
                                >
                                  <AlertCircle className="w-3.5 h-3.5" />
                                  无效
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                onClick={handleImportClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              {importState.step === 'preview' && (
                <button
                  onClick={handleConfirmImport}
                  disabled={importState.importing || importState.previewData.filter(r => r.valid).length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#10469c] rounded-md hover:bg-[#0d3a80] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  {importState.importing ? '导入中...' : `确认导入 (${importState.previewData.filter(r => r.valid).length})`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
