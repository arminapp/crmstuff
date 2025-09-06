'use client';

import { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line,
  ResponsiveContainer 
} from 'recharts';
import { CRMTable } from '@/types/crm';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, Download } from 'lucide-react';

interface ChartViewProps {
  table: CRMTable;
}

type ChartType = 'bar' | 'pie' | 'line';

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#F97316', '#06B6D4', '#84CC16'];

export default function ChartView({ table }: ChartViewProps) {
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [selectedField, setSelectedField] = useState<string>('');

  // Get numeric and categorical fields for visualization
  const numericFields = table.fields.filter(field => field.type === 'number');
  const categoricalFields = table.fields.filter(field => 
    field.type === 'text' || field.type === 'select' || field.type === 'boolean'
  );

  // Generate chart data based on selected field and type
  const chartData = useMemo(() => {
    if (!selectedField || !table.data.length) return [];

    const field = table.fields.find(f => f.id === selectedField);
    if (!field) return [];

    if (field.type === 'number') {
      // For numeric fields, create ranges or use direct values
      return table.data.map((record, index) => ({
        name: `Record ${index + 1}`,
        value: Number(record[selectedField]) || 0,
        [selectedField]: Number(record[selectedField]) || 0
      }));
    } else {
      // For categorical fields, count occurrences
      const counts = table.data.reduce((acc, record) => {
        const value = record[selectedField]?.toString() || 'Unknown';
        acc[value] = (acc[value] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return Object.entries(counts).map(([name, value]) => ({
        name,
        value,
        count: value
      }));
    }
  }, [selectedField, table.data, table.fields]);

  // Auto-select first available field
  if (!selectedField && (numericFields.length > 0 || categoricalFields.length > 0)) {
    const firstField = numericFields.length > 0 ? numericFields[0] : categoricalFields[0];
    setSelectedField(firstField.id);
  }

  const renderChart = () => {
    if (!chartData.length) {
      return (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data to Visualize</h3>
            <p className="text-gray-600">
              This table doesn't have suitable data for charting.
            </p>
          </div>
        </div>
      );
    }

    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar 
                dataKey="value" 
                fill="#3B82F6"
                name={table.fields.find(f => f.id === selectedField)?.name || 'Value'}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name={table.fields.find(f => f.id === selectedField)?.name || 'Value'}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const availableFields = [...numericFields, ...categoricalFields];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Data Visualization</h2>
          <p className="text-gray-600">{table.name}</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center">
          <Download className="h-4 w-4 mr-2" />
          Export Chart
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        {/* Chart Type */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Chart Type:</span>
          <div className="flex bg-white rounded-lg p-1 border">
            <button
              onClick={() => setChartType('bar')}
              className={`flex items-center px-3 py-1 rounded text-sm transition-colors ${
                chartType === 'bar' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="h-4 w-4 mr-1" />
              Bar
            </button>
            <button
              onClick={() => setChartType('pie')}
              className={`flex items-center px-3 py-1 rounded text-sm transition-colors ${
                chartType === 'pie' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <PieChartIcon className="h-4 w-4 mr-1" />
              Pie
            </button>
            <button
              onClick={() => setChartType('line')}
              className={`flex items-center px-3 py-1 rounded text-sm transition-colors ${
                chartType === 'line' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <TrendingUp className="h-4 w-4 mr-1" />
              Line
            </button>
          </div>
        </div>

        {/* Field Selection */}
        {availableFields.length > 0 && (
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Field:</span>
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {availableFields.map((field) => (
                <option key={field.id} value={field.id}>
                  {field.name} ({field.type})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        {availableFields.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Chartable Fields</h3>
              <p className="text-gray-600">
                This table doesn't contain numeric or categorical fields suitable for visualization.
              </p>
            </div>
          </div>
        ) : (
          renderChart()
        )}
      </div>

      {/* Chart Insights */}
      {chartData.length > 0 && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">Chart Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{chartData.length}</div>
              <div className="text-sm text-blue-700">Data Points</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {Math.max(...chartData.map(d => d.value)).toLocaleString()}
              </div>
              <div className="text-sm text-blue-700">Max Value</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {(chartData.reduce((sum, d) => sum + d.value, 0) / chartData.length).toFixed(1)}
              </div>
              <div className="text-sm text-blue-700">Average</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}