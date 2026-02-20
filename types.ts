
export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Message {
  role: Role;
  text: string;
  image?: string;
  isThinking?: boolean;
}

export interface ChatState {
  messages: Message[];
  isAnalyzing: boolean;
  currentImage: string | null;
}
