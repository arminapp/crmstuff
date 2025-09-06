'use client';

import { useState } from 'react';
import { useCRMStore } from '@/store/crmStore';
import { Table, BarChart3, PieChart, Settings, Mic, Plus, Edit, Trash2 } from 'lucide-react';
import { CRMTable } from '@/types/crm';
import DataTable from './DataTable';
import ChartView from './ChartView';
import VoiceCommands from './VoiceCommands';

export default function CRMInterface() {
  const { generatedCRM } = useCRMStore();
  const [activeView, setActiveView] = useState<'tables' | 'charts' | 'voice'>('tables');
  const [selectedTable, setSelectedTable] = useState<CRMTable | null>(null);

  if (!generatedCRM) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg">
          <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            No CRM Generated
          </h2>
          <p className="text-gray-600">
            Complete the voice assessment to generate your custom CRM.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold text-gray-900">
              Your Custom CRM
            </h1>
            
            {/* View Toggle */}
            <div className="flex items-center space-x-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setActiveView('tables')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'tables'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Table className="h-4 w-4 mr-2" />
                  Tables
                </button>
                <button
                  onClick={() => setActiveView('charts')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'charts'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Charts
                </button>
                <button
                  onClick={() => setActiveView('voice')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeView === 'voice'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Mic className="h-4 w-4 mr-2" />
                  Voice
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex">
          {/* Sidebar */}
          {(activeView === 'tables' || activeView === 'charts') && (
            <div className="w-64 bg-white rounded-lg shadow-sm mr-6 p-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Tables ({generatedCRM.tables.length})
              </h3>
              <div className="space-y-2">
                {generatedCRM.tables.map((table) => (
                  <button
                    key={table.id}
                    onClick={() => setSelectedTable(table)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                      selectedTable?.id === table.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium">{table.name}</div>
                    <div className="text-xs text-gray-500">
                      {table.data.length} records, {table.fields.length} fields
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1">
            {activeView === 'tables' && (
              <div className="bg-white rounded-lg shadow-sm">
                {selectedTable ? (
                  <DataTable table={selectedTable} />
                ) : (
                  <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                      <Table className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Select a Table
                      </h3>
                      <p className="text-gray-600">
                        Choose a table from the sidebar to view and manage its data.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeView === 'charts' && (
              <div className="bg-white rounded-lg shadow-sm">
                {selectedTable ? (
                  <ChartView table={selectedTable} />
                ) : (
                  <div className="flex items-center justify-center h-96">
                    <div className="text-center">
                      <PieChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        Select a Table for Charts
                      </h3>
                      <p className="text-gray-600">
                        Choose a table from the sidebar to visualize its data.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeView === 'voice' && <VoiceCommands />}
          </div>
        </div>
      </div>
    </div>
  );
}