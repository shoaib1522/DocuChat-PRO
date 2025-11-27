import React, { useState, useEffect } from 'react'
import { Menu, X, AlertCircle } from 'lucide-react'
import { ChatInterface, DocumentUpload, DocumentList, SearchPanel } from '@/components'
import { useChatStore } from '@/store/chatStore'
import { apiService } from '@/services/api'
import './App.css'

type TabType = 'chat' | 'search' | 'documents'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('chat')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [apiHealth, setApiHealth] = useState(false)
  const { error, setError } = useChatStore()

  useEffect(() => {
    checkApiHealth()
    const interval = setInterval(checkApiHealth, 30000) // Check every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const checkApiHealth = async () => {
    try {
      await apiService.getHealth()
      setApiHealth(true)
    } catch {
      setApiHealth(false)
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } bg-slate-900 text-white transition-all duration-300 overflow-hidden flex flex-col`}
      >
        <div className="p-4 border-b border-slate-700">
          <h1 className="text-xl font-bold">DocuChat Pro</h1>
          <p className="text-xs text-slate-400">Document Intelligence</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <TabButton
            label="Chat"
            active={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
          />
          <TabButton
            label="Search"
            active={activeTab === 'search'}
            onClick={() => setActiveTab('search')}
          />
          <TabButton
            label="Documents"
            active={activeTab === 'documents'}
            onClick={() => setActiveTab('documents')}
          />
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${apiHealth ? 'bg-green-400' : 'bg-red-400'}`} />
            <span className="text-xs text-slate-300">{apiHealth ? 'Connected' : 'Offline'}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <h2 className="text-lg font-semibold text-gray-800 capitalize">
            {activeTab === 'chat' && 'Chat with Your Documents'}
            {activeTab === 'search' && 'Search Documents'}
            {activeTab === 'documents' && 'Document Management'}
          </h2>
          <div className="w-12" />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-4 mt-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <p className="flex-1">{error}</p>
            <button
              onClick={() => setError(null)}
              className="text-red-700 hover:text-red-900"
            >
              ×
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-hidden p-4">
          {activeTab === 'chat' && <ChatInterface />}
          {activeTab === 'search' && <SearchPanel />}
          {activeTab === 'documents' && <DocumentListView />}
        </div>
      </div>
    </div>
  )
}

function TabButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-2 rounded transition ${
        active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
      }`}
    >
      {label}
    </button>
  )
}

function DocumentListView() {
  const [showUpload, setShowUpload] = useState(false)

  return (
    <div className="bg-white rounded-lg p-6 h-full flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-6">
        {showUpload && (
          <div>
            <button
              onClick={() => setShowUpload(false)}
              className="mb-4 text-sm text-blue-500 hover:text-blue-600"
            >
              ← Back
            </button>
            <DocumentUpload />
          </div>
        )}

        {!showUpload && (
          <>
            <DocumentList />
            <button
              onClick={() => setShowUpload(true)}
              className="mt-4 w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Upload New Document
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default App
