import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MENTOR_SYSTEM_INSTRUCTION } from '../constants';
import { ChatMessage, ChatMessageAuthor, GroundingSource } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const buildHistory = (messages: ChatMessage[]) => {
    return messages
      .filter(msg => msg.author !== ChatMessageAuthor.SYSTEM)
      .map(msg => {
        const parts: ({ text: string } | { inlineData: { data: string; mimeType: string } })[] = [];

        // Add file part first if it exists for a user message
        if (msg.author === ChatMessageAuthor.USER && msg.fileData) {
            parts.push({
                inlineData: {
                    data: msg.fileData.data,
                    mimeType: msg.fileData.mimeType,
                }
            });
        }
        
        // Then add the text part
        parts.push({ text: msg.content });

        return {
          role: msg.author === ChatMessageAuthor.USER ? 'user' : 'model',
          parts,
        };
      });
};

export const generateMentorResponse = async (
    prompt: string, 
    history: ChatMessage[],
    filePart?: { inlineData: { data: string; mimeType: string; } }
) => {
    const model = 'gemini-2.5-pro';
    
    const userParts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [];
    if (filePart) {
        userParts.push(filePart);
    }
    // The prompt is always included, even if it's an empty string when a file is provided.
    userParts.push({ text: prompt });
    
    const contents = [...buildHistory(history), { role: 'user', parts: userParts }];
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model,
        contents,
        config: {
            systemInstruction: MENTOR_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingBudget: 32768 }
        }
    });

    return { text: response.text, sources: [] };
};

export const generateSearchResponse = async (prompt: string) => {
    const model = 'gemini-2.5-flash';
    
    const response: GenerateContentResponse = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            tools: [{googleSearch: {}}],
        },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources: GroundingSource[] = groundingChunks
      ?.filter((chunk: any) => chunk.web)
      .map((chunk: any) => ({
        uri: chunk.web.uri,
        title: chunk.web.title,
      })) || [];
      
    return { text: response.text, sources };
};