export interface CRMField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'email' | 'phone' | 'select' | 'boolean';
  required: boolean;
  options?: string[];
}

export interface CRMTable {
  id: string;
  name: string;
  fields: CRMField[];
  data: Record<string, any>[];
}

export interface CRMRequirement {
  id: string;
  category: 'industry' | 'features' | 'data' | 'workflow' | 'integration';
  question: string;
  answer?: string;
  importance: 'low' | 'medium' | 'high';
  satisfied: boolean;
}

export interface CRMSchema {
  tables: CRMTable[];
  relationships: {
    from: string;
    to: string;
    type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  }[];
}

export interface VoiceSession {
  id: string;
  transcript: string;
  requirements: CRMRequirement[];
  schema: CRMSchema | null;
  isActive: boolean;
  completionPercentage: number;
}