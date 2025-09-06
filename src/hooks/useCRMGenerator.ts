import { useState } from 'react';
import { useCRMStore } from '@/store/crmStore';
import { generateCRMSchema } from '@/lib/crmGenerator';

export const useCRMGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { currentSession, setGeneratedCRM } = useCRMStore();

  const generateCRM = async () => {
    if (!currentSession?.requirements) {
      setError('No requirements available to generate CRM');
      return;
    }

    const satisfiedRequirements = currentSession.requirements.filter(req => req.satisfied);
    
    if (satisfiedRequirements.length === 0) {
      setError('Please answer more questions before generating your CRM');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const schema = await generateCRMSchema(satisfiedRequirements);
      setGeneratedCRM(schema);
      
      // Announce completion
      if ('speechSynthesis' in window) {
        const message = `Great! I've generated your custom CRM with ${schema.tables.length} tables. You can now interact with your CRM using voice commands.`;
        const utterance = new SpeechSynthesisUtterance(message);
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate CRM';
      setError(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const canGenerate = () => {
    if (!currentSession?.requirements) return false;
    const satisfiedCount = currentSession.requirements.filter(req => req.satisfied).length;
    return satisfiedCount >= 3; // Require at least 3 satisfied requirements
  };

  return {
    generateCRM,
    isGenerating,
    error,
    canGenerate: canGenerate()
  };
};