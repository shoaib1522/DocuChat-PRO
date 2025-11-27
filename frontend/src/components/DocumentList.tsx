import React, { useEffect, useState } from 'react'
import { Trash2, FileText, Loader } from 'lucide-react'
import { useChatStore } from '@/store/chatStore'
import { apiService } from '@/services/api'
import { Document } from '@/types'

export const DocumentList: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const { documents, setDocuments, removeDocument } = useChatStore()

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    setLoading(true)
    try {
      const data = await apiService.listDocuments()
      setDocuments(data.documents || [])
    } catch (error) {
      console.error('Failed to load documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (source: string) => {
    if (!confirm(`Delete "${source}"?`)) return

    setDeleting(source)
    try {
      await apiService.deleteDocument(source)
      removeDocument(source)
    } catch (error) {
      console.error('Failed to delete document:', error)
    } finally {
      setDeleting(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-gray-700 mb-4">Uploaded Documents ({documents.length})</h3>
      {documents.length === 0 ? (
        <p className="text-gray-500 text-sm">No documents uploaded yet</p>
      ) : (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.source}
              className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-200 hover:border-gray-300"
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-gray-700">{doc.source}</p>
                  <p className="text-xs text-gray-500">{doc.chunks} chunks</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(doc.source)}
                disabled={deleting === doc.source}
                className="p-1 hover:bg-red-50 text-red-500 rounded transition disabled:opacity-50"
              >
                {deleting === doc.source ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
