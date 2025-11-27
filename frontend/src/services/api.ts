import axios, { AxiosInstance } from 'axios'
import { ChatRequest, ChatResponse, DocumentUploadResponse, SearchResult } from '@/types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

class APIService {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  // Health
  async getHealth() {
    const response = await this.client.get('/health')
    return response.data
  }

  // Documents
  async uploadDocument(file: File) {
    const formData = new FormData()
    formData.append('file', file)

    const response = await this.client.post<DocumentUploadResponse>(
      '/api/documents/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return response.data
  }

  async listDocuments() {
    const response = await this.client.get('/api/documents/list')
    return response.data
  }

  async deleteDocument(docId: string) {
    const response = await this.client.delete(`/api/documents/delete/${docId}`)
    return response.data
  }

  // Search
  async searchDocuments(query: string, topK: number = 5) {
    const response = await this.client.post<{
      results: SearchResult[]
      query: string
      response_time: number
    }>('/api/search/', {
      query,
      top_k: topK,
    })
    return response.data
  }

  // Chat
  async chat(request: ChatRequest) {
    const response = await this.client.post<ChatResponse>('/api/chat/', request)
    return response.data
  }

  async chatStream(request: ChatRequest, onChunk: (chunk: string) => void) {
    const response = await this.client.post('/api/chat/stream', request, {
      responseType: 'stream',
    })

    // Handle stream manually since axios doesn't support streaming well
    return response.data
  }

  // Stream chat with fetch API
  async *streamChat(query: string, topK: number = 5) {
    const response = await fetch(`${API_URL}/api/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, top_k: topK }),
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }

    const reader = response.body?.getReader()
    if (!reader) return

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')

      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i].trim()
        if (line) {
          try {
            const data = JSON.parse(line)
            yield data
          } catch (e) {
            console.error('Error parsing stream data:', e)
          }
        }
      }

      buffer = lines[lines.length - 1]
    }

    if (buffer.trim()) {
      try {
        const data = JSON.parse(buffer)
        yield data
      } catch (e) {
        console.error('Error parsing final stream data:', e)
      }
    }
  }
}

export const apiService = new APIService()
