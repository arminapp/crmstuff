'use client';

import { useState, useEffect } from 'react';
import { Mic, MicOff, Play, Pause, CheckCircle, Circle, MessageSquare } from 'lucide-react';
import { useCRMStore } from '@/store/crmStore';
import { useVoiceInteraction } from '@/hooks/useVoiceInteraction';

export default function VoiceAssessment() {
  const { currentSession, startSession, endSession } = useCRMStore();
  const { 
    transcript, 
    listening, 
    isProcessing,
    startListening, 
    stopListening,
    browserSupportsSpeechRecognition 
  } = useVoiceInteraction();

  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    if (!currentSession && hasStarted) {
      startSession();
    }
  }, [hasStarted, currentSession, startSession]);

  const handleStart = () => {
    setHasStarted(true);
    startSession();
    
    // Welcome message
    const welcomeMsg = "Hi! I'm your CRM builder assistant. I'll help you create a custom CRM system. Tell me about your business and what you need to track.";
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(welcomeMsg);
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    }
  };

  if (!browserSupportsSpeechRecognition) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg">
          <MessageSquare className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Speech Recognition Not Supported
          </h2>
          <p className="text-gray-600">
            Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
          </p>
        </div>
      </div>
    );
  }

  if (!hasStarted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center p-12 bg-white rounded-xl shadow-xl max-w-md">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mic className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Voice CRM Builder
          </h1>
          <p className="text-gray-600 mb-8">
            Let's build your perfect CRM system together. I'll ask questions about your business needs and create a custom solution.
          </p>
          <button
            onClick={handleStart}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105"
          >
            Start Building My CRM
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Voice Control Panel */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Voice Assistant
              </h2>
              
              {/* Voice Status Indicator */}
              <div className="mb-6">
                <div className={`w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 ${
                  listening ? 'bg-red-100 animate-pulse' : 'bg-gray-100'
                }`}>
                  {listening ? (
                    <MicOff className="h-16 w-16 text-red-500" />
                  ) : (
                    <Mic className="h-16 w-16 text-gray-400" />
                  )}
                </div>
                
                <div className="text-sm text-gray-600 mb-4">
                  {listening ? 'Listening...' : isProcessing ? 'Processing...' : 'Ready to listen'}
                </div>

                {/* Control Buttons */}
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={listening ? stopListening : startListening}
                    disabled={isProcessing}
                    className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                      listening 
                        ? 'bg-red-500 hover:bg-red-600 text-white' 
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                    } disabled:opacity-50`}
                  >
                    {listening ? (
                      <>
                        <Pause className="h-5 w-5 inline mr-2" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="h-5 w-5 inline mr-2" />
                        Start
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Live Transcript */}
              {transcript && (
                <div className="bg-gray-50 rounded-lg p-4 text-left">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">
                    Current Input:
                  </h3>
                  <p className="text-gray-800">{transcript}</p>
                </div>
              )}
            </div>
          </div>

          {/* Requirements Progress Panel */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">
                CRM Requirements
              </h2>
              <div className="text-sm text-gray-600">
                {currentSession?.completionPercentage || 0}% Complete
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full h-2 transition-all duration-500"
                  style={{ width: `${currentSession?.completionPercentage || 0}%` }}
                />
              </div>
            </div>

            {/* Requirements List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {currentSession?.requirements?.length ? (
                currentSession.requirements.map((req) => (
                  <div key={req.id} className="border rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      {req.satisfied ? (
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-gray-300 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            req.category === 'industry' ? 'bg-purple-100 text-purple-700' :
                            req.category === 'features' ? 'bg-blue-100 text-blue-700' :
                            req.category === 'data' ? 'bg-green-100 text-green-700' :
                            req.category === 'workflow' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {req.category}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            req.importance === 'high' ? 'bg-red-100 text-red-700' :
                            req.importance === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {req.importance} priority
                          </span>
                        </div>
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {req.question}
                        </p>
                        {req.answer && (
                          <p className="text-sm text-gray-600">
                            Answer: {req.answer}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Start talking to begin gathering your CRM requirements</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full Transcript */}
        {currentSession?.transcript && (
          <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Conversation Transcript
            </h3>
            <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
              <p className="text-gray-800 whitespace-pre-wrap">
                {currentSession.transcript}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}