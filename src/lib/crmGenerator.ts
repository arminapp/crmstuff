import openai from './openai';
import { CRMRequirement, CRMSchema, CRMTable, CRMField } from '@/types/crm';

export async function generateCRMSchema(requirements: CRMRequirement[]): Promise<CRMSchema> {
  const satisfiedRequirements = requirements.filter(req => req.satisfied);
  
  if (satisfiedRequirements.length === 0) {
    throw new Error('No satisfied requirements to generate CRM schema');
  }

  const requirementsText = satisfiedRequirements.map(req => 
    `${req.category}: ${req.question} - ${req.answer} (${req.importance} priority)`
  ).join('\n');

  const prompt = `
Based on these CRM requirements, generate a complete CRM database schema:

${requirementsText}

Generate a JSON response with this exact structure:
{
  "tables": [
    {
      "id": "contacts",
      "name": "Contacts",
      "fields": [
        {
          "id": "id",
          "name": "ID",
          "type": "text",
          "required": true
        },
        {
          "id": "name",
          "name": "Full Name",
          "type": "text",
          "required": true
        },
        {
          "id": "email",
          "name": "Email",
          "type": "email",
          "required": true
        }
      ],
      "data": []
    }
  ],
  "relationships": [
    {
      "from": "contacts",
      "to": "deals",
      "type": "one-to-many"
    }
  ]
}

Field types available: text, number, date, email, phone, select, boolean
For select fields, include "options" array with possible values.

Create tables for:
- Core entities mentioned (contacts, companies, deals, etc.)
- Additional tables based on industry requirements
- Supporting tables for workflows mentioned
- Custom fields based on specific needs

Include realistic sample data (2-3 records per table) in the "data" array for each table.
Make sure all relationships make business sense.
`;

  try {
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
    
    // Add sample data to each table
    const tablesWithData = await Promise.all(
      response.tables.map(async (table: CRMTable) => {
        const sampleData = await generateSampleData(table, requirements);
        return {
          ...table,
          data: sampleData
        };
      })
    );

    return {
      ...response,
      tables: tablesWithData
    };
  } catch (error) {
    console.error('Error generating CRM schema:', error);
    throw new Error('Failed to generate CRM schema');
  }
}

async function generateSampleData(table: CRMTable, requirements: CRMRequirement[]): Promise<Record<string, any>[]> {
  const prompt = `
Generate 3-5 realistic sample records for a CRM table with these fields:
${JSON.stringify(table.fields, null, 2)}

Based on these business requirements:
${requirements.map(req => `${req.category}: ${req.answer}`).join('\n')}

Return a JSON array of records. Use realistic data that fits the business context.
For ID fields, use sequential numbers (1, 2, 3, etc.)
For dates, use recent dates in YYYY-MM-DD format.
For select fields, use values from the options array.
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }]
    });

    const rawContent = completion.choices[0].message.content || '[]';
    
    // Extract JSON from markdown code blocks or clean up the response
    let jsonContent = rawContent;
    
    // Remove markdown code blocks if present
    const jsonMatch = rawContent.match(/```(?:json)?\s*(\[[\s\S]*\])\s*```/);
    if (jsonMatch) {
      jsonContent = jsonMatch[1];
    } else {
      // Try to find JSON array in the response
      const jsonStart = rawContent.indexOf('[');
      const jsonEnd = rawContent.lastIndexOf(']');
      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        jsonContent = rawContent.slice(jsonStart, jsonEnd + 1);
      }
    }
    
    const sampleData = JSON.parse(jsonContent);
    return sampleData;
  } catch (error) {
    console.error('Error generating sample data:', error);
    // Return fallback sample data
    return [
      table.fields.reduce((record, field) => {
        record[field.id] = field.type === 'number' ? 1 : 
                          field.type === 'date' ? '2024-01-01' :
                          field.type === 'boolean' ? true :
                          field.type === 'email' ? 'example@example.com' :
                          field.type === 'phone' ? '(555) 123-4567' :
                          'Sample Data';
        return record;
      }, {} as Record<string, any>)
    ];
  }
}