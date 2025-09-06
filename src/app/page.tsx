'use client';

import { useState } from 'react';
import { useCRMStore } from '@/store/crmStore';
import { useCRMGenerator } from '@/hooks/useCRMGenerator';
import VoiceAssessment from '@/components/VoiceAssessment';
import CRMInterface from '@/components/CRMInterface';
import { ArrowRight, Sparkles, Target, Zap } from 'lucide-react';

export default function Home() {
  const { generatedCRM, currentSession } = useCRMStore();
  const { generateCRM, isGenerating, canGenerate } = useCRMGenerator();
  const [currentPhase, setCurrentPhase] = useState<'assessment' | 'generation' | 'crm'>('assessment');

  // Auto-advance phases based on state
  if (currentPhase === 'assessment' && canGenerate) {
    // User has provided enough requirements
  }
  
  if (currentPhase === 'generation' && generatedCRM) {
    setCurrentPhase('crm');
  }

  const handleGenerateCRM = async () => {
    setCurrentPhase('generation');
    await generateCRM();
  };

  const getCompletionPercentage = () => {
    return currentSession?.completionPercentage || 0;
  };

  if (currentPhase === 'crm' && generatedCRM) {
    return <CRMInterface />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-4">
              <h1 className="text-lg font-bold text-gray-900">Voice CRM Builder</h1>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <div className={`flex items-center space-x-1 ${currentPhase === 'assessment' ? 'text-blue-600' : 'text-green-600'}`}>
                  <Target className="h-4 w-4" />
                  <span>Assessment</span>
                </div>
                <ArrowRight className="h-4 w-4" />
                <div className={`flex items-center space-x-1 ${currentPhase === 'generation' ? 'text-blue-600' : currentPhase === 'crm' ? 'text-green-600' : 'text-gray-400'}`}>
                  <Sparkles className="h-4 w-4" />
                  <span>Generation</span>
                </div>
                <ArrowRight className="h-4 w-4" />
                <div className={`flex items-center space-x-1 ${currentPhase === 'crm' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <Zap className="h-4 w-4" />
                  <span>Your CRM</span>
                </div>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              {getCompletionPercentage()}% Complete
            </div>
          </div>
          <div className="bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full h-2 transition-all duration-500"
              style={{ width: `${getCompletionPercentage()}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-20">
        {currentPhase === 'assessment' && (
          <div>
            <VoiceAssessment />
            
            {/* Generate CRM Button */}
            {canGenerate && (
              <div className="fixed bottom-6 right-6">
                <button
                  onClick={handleGenerateCRM}
                  disabled={isGenerating}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                >
                  <Sparkles className="h-6 w-6" />
                  <span>{isGenerating ? 'Generating Your CRM...' : 'Generate My CRM'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {currentPhase === 'generation' && (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center p-12 bg-white rounded-xl shadow-xl max-w-md">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-spin">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Building Your Custom CRM
              </h2>
              <p className="text-gray-600 mb-6">
                I'm analyzing your requirements and creating a personalized CRM system with tables, fields, and sample data tailored to your business needs.
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600">
                  This may take 30-60 seconds...
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
