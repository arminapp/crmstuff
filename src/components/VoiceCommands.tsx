'use client';

import { useState, useCallback } from 'react';
import { Mic, MicOff, MessageSquare, BarChart3, Users, DollarSign } from 'lucide-react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { useCRMStore } from '@/store/crmStore';
import openai from '@/lib/openai';

interface VoiceCommand {
  id: string;
  command: string;
  response: string;
  timestamp: Date;
  type: 'query' | 'action' | 'visualization';
}

export default function VoiceCommands() {
  const { generatedCRM } = useCRMStore();
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [commands, setCommands] = useState<VoiceCommand[]>([]);
  const [currentVisualization, setCurrentVisualization] = useState<any>(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  const processVoiceCommand = useCallback(async (command: string) => {
    if (!command.trim() || !generatedCRM) return;

    setIsProcessing(true);

    try {
      const prompt = `
You are a CRM assistant that processes voice commands for a custom CRM system.

CRM Schema:
${JSON.stringify(generatedCRM, null, 2)}

User Command: "${command}"

Analyze the command and respond with JSON in this format:
{
  "type": "query|action|visualization",
  "response": "Natural language response to the user",
  "data": "Relevant data or chart configuration if applicable",
  "action": "Specific action taken if any"
}

Handle these types of commands:
1. Data queries: "Show me all contacts", "How many deals do we have?", "What's our revenue?"
2. Visualizations: "Show me a chart of sales", "Graph our contact growth", "Pie chart of deal stages"
3. Actions: "Add a new contact", "Update customer info", "Delete old records"

Make responses conversational and helpful. For visualizations, include chart configuration data.
`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }]
      });

      const rawContent = completion.choices[0].message.content || '{}';
      
      // Extract JSON from markdown code blocks or clean up the response
      let jsonContent = rawContent;
      
      // Remove markdown code blocks if present
      const jsonMatch = rawContent.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        jsonContent = jsonMatch[1];
      } else {
        // Try to find JSON object in the response
        const jsonStart = rawContent.indexOf('{');
        const jsonEnd = rawContent.lastIndexOf('}');
        if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
          jsonContent = rawContent.slice(jsonStart, jsonEnd + 1);
        }
      }
      
      const result = JSON.parse(jsonContent);
      
      const newCommand: VoiceCommand = {
        id: Date.now().toString(),
        command,
        response: result.response || "I processed your command.",
        timestamp: new Date(),
        type: result.type || 'query'
      };

      setCommands(prev => [newCommand, ...prev]);

      // Handle visualization commands
      if (result.type === 'visualization' && result.data) {
        setCurrentVisualization(result.data);
      }

      // Speak the response
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(result.response);
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
      }

    } catch (error) {
      console.error('Error processing command:', error);
      const errorCommand: VoiceCommand = {
        id: Date.now().toString(),
        command,
        response: "Sorry, I couldn't process that command. Please try again.",
        timestamp: new Date(),
        type: 'query'
      };
      setCommands(prev => [errorCommand, ...prev]);
    } finally {
      setIsProcessing(false);
    }
  }, [generatedCRM]);

  const startListening = () => {
    if (!browserSupportsSpeechRecognition) {
      alert('Speech recognition not supported');
      return;
    }
    
    resetTranscript();
    setIsListening(true);
    SpeechRecognition.startListening({ 
      continuous: false, 
      language: 'en-US' 
    });
  };

  const stopListening = () => {
    SpeechRecognition.stopListening();
    setIsListening(false);
    
    if (transcript.trim()) {
      processVoiceCommand(transcript);
      resetTranscript();
    }
  };

  const getCommandIcon = (type: string) => {
    switch (type) {
      case 'visualization':
        return <BarChart3 className="h-4 w-4" />;
      case 'action':
        return <Users className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getQuickStats = () => {
    if (!generatedCRM) return null;
    
    const totalRecords = generatedCRM.tables.reduce((sum, table) => sum + table.data.length, 0);
    const totalTables = generatedCRM.tables.length;
    
    return { totalRecords, totalTables };
  };

  const stats = getQuickStats();

  return (
    <div className="space-y-6">
      {/* Voice Control Panel */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Voice CRM Assistant
        </h2>
        
        <div className="text-center mb-6">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 ${
            isListening ? 'bg-red-100 animate-pulse' : 'bg-blue-100'
          }`}>
            {isListening ? (
              <MicOff className="h-12 w-12 text-red-500" />
            ) : (
              <Mic className="h-12 w-12 text-blue-500" />
            )}
          </div>
          
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">
              {isListening ? 'Listening...' : isProcessing ? 'Processing...' : 'Ready for commands'}
            </p>
            
            {transcript && (
              <div className="bg-gray-50 rounded-lg p-3 text-gray-800 mb-4">
                "{transcript}"
              </div>
            )}
          </div>
          
          <button
            onClick={isListening ? stopListening : startListening}
            disabled={isProcessing}
            className={`px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
              isListening 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            } disabled:opacity-50`}
          >
            {isListening ? 'Stop Listening' : 'Start Voice Command'}
          </button>
        </div>

        {/* Quick Stats */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalTables}</div>
              <div className="text-sm text-gray-600">Tables</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.totalRecords}</div>
              <div className="text-sm text-gray-600">Records</div>
            </div>
          </div>
        )}
      </div>

      {/* Sample Commands */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Try These Commands
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { text: "Show me all contacts", icon: <Users className="h-4 w-4" /> },
            { text: "How many deals do we have?", icon: <DollarSign className="h-4 w-4" /> },
            { text: "Create a sales chart", icon: <BarChart3 className="h-4 w-4" /> },
            { text: "What's our revenue this month?", icon: <DollarSign className="h-4 w-4" /> }
          ].map((cmd, index) => (
            <button
              key={index}
              onClick={() => processVoiceCommand(cmd.text)}
              className="flex items-center space-x-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-left transition-colors"
            >
              {cmd.icon}
              <span className="text-sm text-gray-700">{cmd.text}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Command History */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Command History
        </h3>
        
        {commands.length > 0 ? (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {commands.map((cmd) => (
              <div key={cmd.id} className="border rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-full ${
                    cmd.type === 'visualization' ? 'bg-purple-100 text-purple-600' :
                    cmd.type === 'action' ? 'bg-green-100 text-green-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {getCommandIcon(cmd.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="font-medium text-gray-900">You:</span>
                      <span className="text-sm text-gray-500">
                        {cmd.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-2">{cmd.command}</p>
                    <div className="bg-gray-50 rounded p-3">
                      <span className="font-medium text-gray-900">Assistant:</span>
                      <p className="text-gray-700 mt-1">{cmd.response}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No commands yet. Try asking about your CRM data!</p>
          </div>
        )}
      </div>
    </div>
  );
}