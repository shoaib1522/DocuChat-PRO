import { create } from 'zustand'
import { ChatMessage, Document } from '@/types'

interface ChatState {
  messages: ChatMessage[]
  documents: Document[]
  isLoading: boolean
  error: string | null
  currentQuery: string

  // Chat actions
  addMessage: (message: ChatMessage) => void
  clearMessages: () => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setCurrentQuery: (query: string) => void

  // Document actions
  setDocuments: (documents: Document[]) => void
  addDocument: (document: Document) => void
  removeDocument: (source: string) => void
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  documents: [],
  isLoading: false,
  error: null,
  currentQuery: '',

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  clearMessages: () =>
    set({
      messages: [],
    }),

  setLoading: (loading) =>
    set({
      isLoading: loading,
    }),

  setError: (error) =>
    set({
      error,
    }),

  setCurrentQuery: (query) =>
    set({
      currentQuery: query,
    }),

  setDocuments: (documents) =>
    set({
      documents,
    }),

  addDocument: (document) =>
    set((state) => ({
      documents: [...state.documents, document],
    })),

  removeDocument: (source) =>
    set((state) => ({
      documents: state.documents.filter((doc) => doc.source !== source),
    })),
}))
