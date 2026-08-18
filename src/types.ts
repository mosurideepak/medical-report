export interface ReportMetadata {
  filename: string;
  pageCount: number;
  charCount: number;
  wordCount: number;
  chunkCount: number;
  uploadedAt: string;
  extractionMethod?: string;
}

export interface ChunkItem {
  id: number;
  text: string;
  similarityScore?: number;
  pageNumber?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  retrievedChunks?: number;
  grounded?: boolean;
}
