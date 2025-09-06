import { create } from 'zustand';
import { CRMRequirement, CRMSchema, VoiceSession } from '@/types/crm';

interface CRMState {
  currentSession: VoiceSession | null;
  generatedCRM: CRMSchema | null;
  isListening: boolean;
  isProcessing: boolean;
  
  // Actions
  startSession: () => void;
  endSession: () => void;
  updateTranscript: (text: string) => void;
  updateRequirements: (requirements: CRMRequirement[]) => void;
  setGeneratedCRM: (crm: CRMSchema) => void;
  setListening: (listening: boolean) => void;
  setProcessing: (processing: boolean) => void;
}

export const useCRMStore = create<CRMState>((set, get) => ({
  currentSession: null,
  generatedCRM: null,
  isListening: false,
  isProcessing: false,

  startSession: () => {
    const newSession: VoiceSession = {
      id: Date.now().toString(),
      transcript: '',
      requirements: [],
      schema: null,
      isActive: true,
      completionPercentage: 0
    };
    set({ currentSession: newSession });
  },

  endSession: () => {
    const { currentSession } = get();
    if (currentSession) {
      set({ 
        currentSession: { ...currentSession, isActive: false },
        isListening: false 
      });
    }
  },

  updateTranscript: (text: string) => {
    const { currentSession } = get();
    if (currentSession) {
      set({ 
        currentSession: { 
          ...currentSession, 
          transcript: currentSession.transcript + ' ' + text 
        } 
      });
    }
  },

  updateRequirements: (requirements: CRMRequirement[]) => {
    const { currentSession } = get();
    if (currentSession) {
      const completionPercentage = Math.round(
        (requirements.filter(r => r.satisfied).length / requirements.length) * 100
      );
      set({ 
        currentSession: { 
          ...currentSession, 
          requirements,
          completionPercentage 
        } 
      });
    }
  },

  setGeneratedCRM: (crm: CRMSchema) => {
    set({ generatedCRM: crm });
  },

  setListening: (listening: boolean) => {
    set({ isListening: listening });
  },

  setProcessing: (processing: boolean) => {
    set({ isProcessing: processing });
  }
}));