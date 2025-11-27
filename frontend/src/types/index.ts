export interface Document {
  source: string
  chunks: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: string[]
  timestamp: number
}

export interface SearchResult {
  document: string
  distance: number
  metadata: Record<string, any>
}

export interface ChatRequest {
  query: string
  top_k?: number
}

export interface ChatResponse {
  answer: string
  sources: string[]
  response_time: number
}

export interface DocumentUploadResponse {
  id: string
  filename: string
  status: string
  message: string
  chunks: number
}
