// Fix: Removed self-import of 'GroundingSource' which conflicts with its local declaration.

export enum ChatMessageAuthor {
  USER = 'user',
  MENTOR = 'mentor',
  SYSTEM = 'system',
}

export interface ChatMessage {
  author: ChatMessageAuthor;
  content: string;
  filePreview?: string;
  fileData?: { data: string; mimeType: string };
  sources?: GroundingSource[];
}

export interface GroundingSource {
    uri: string;
    title: string;
}

export enum AppMode {
  MENTOR = 'mentor',
  SEARCH = 'search',
}

export interface Session {
  id: string;
  title:string;
  messages: ChatMessage[];
}