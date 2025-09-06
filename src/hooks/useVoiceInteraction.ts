import { useEffect, useCallback } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { useCRMStore } from '@/store/crmStore';
import openai from '@/lib/openai';
import { CRMRequirement } from '@/types/crm';

export const useVoiceInteraction = () => {
  const { 
    transcript, 
    listening, 
    resetTranscript,
    browserSupportsSpeechRecognition 
  } = useSpeechRecognition();

  const {
    currentSession,
    isProcessing,
    updateTranscript,
    updateRequirements,
    setListening,
    setProcessing
  } = useCRMStore();

  const processVoiceInput = useCallback(async (text: string) => {
    if (!text.trim()) return;

    setProcessing(true);
    updateTranscript(text);

    try {
      const prompt = `
You are a CRM requirements analyst. Based on the following conversation transcript, extract and update CRM requirements.

Current transcript: "${currentSession?.transcript || ''} ${text}"

Generate a JSON response with requirements in this format:
{
  "requirements": [
    {
      "id": "unique_id",
      "category": "industry|features|data|workflow|integration",
      "question": "What specific requirement does this address?",
      "answer": "User's response or null if not answered",
      "importance": "low|medium|high",
      "satisfied": true/false
    }
  ],
  "nextQuestion": "What should I ask next to gather more requirements?"
}

Focus on extracting:
- Industry/business type
- Key features needed (contacts, deals, reporting, etc.)
- Data structure requirements
- Workflow preferences
- Integration needs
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
      
      const response = JSON.parse(jsonContent);
      
      if (response.requirements) {
        updateRequirements(response.requirements);
      }

      // Speak the next question
      if (response.nextQuestion && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(response.nextQuestion);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
      }

    } catch (error) {
      console.error('Error processing voice input:', error);
    } finally {
      setProcessing(false);
    }
  }, [currentSession, updateTranscript, updateRequirements, setProcessing]);

  const startListening = useCallback(() => {
    if (!browserSupportsSpeechRecognition) {
      alert('Your browser does not support speech recognition');
      return;
    }
    
    resetTranscript();
    setListening(true);
    SpeechRecognition.startListening({ 
      continuous: true, 
      language: 'en-US' 
    });
  }, [browserSupportsSpeechRecognition, resetTranscript, setListening]);

  const stopListening = useCallback(() => {
    SpeechRecognition.stopListening();
    setListening(false);
    
    if (transcript.trim()) {
      processVoiceInput(transcript);
    }
  }, [transcript, processVoiceInput, setListening]);

  useEffect(() => {
    if (listening && transcript) {
      // Process speech in chunks when user pauses
      const timeoutId = setTimeout(() => {
        if (transcript.trim()) {
          processVoiceInput(transcript);
          resetTranscript();
        }
      }, 2000);

      return () => clearTimeout(timeoutId);
    }
  }, [transcript, listening, processVoiceInput, resetTranscript]);

  return {
    transcript,
    listening,
    isProcessing,
    startListening,
    stopListening,
    browserSupportsSpeechRecognition
  };
};