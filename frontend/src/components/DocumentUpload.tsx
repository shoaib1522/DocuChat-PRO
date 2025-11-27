import React, { useState, useRef } from 'react'
import { Upload, X, CheckCircle, AlertCircle } from 'lucide-react'
import { useChatStore } from '@/store/chatStore'
import { apiService } from '@/services/api'

export const DocumentUpload: React.FC = () => {
  const [dragActive, setDragActive] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const { addDocument, setError } = useChatStore()

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleFile = async (file: File) => {
    // Validate file type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
    if (!validTypes.includes(file.type)) {
      setError('Only PDF, DOCX, and TXT files are supported')
      setUploadStatus('error')
      setStatusMessage('Invalid file type')
      return
    }

    setUploadStatus('uploading')
    setStatusMessage('Uploading and processing...')

    try {
      const response = await apiService.uploadDocument(file)
      addDocument({
        source: response.filename,
        chunks: response.chunks,
      })
      setUploadStatus('success')
      setStatusMessage(`Successfully uploaded "${response.filename}" with ${response.chunks} chunks`)
      setTimeout(() => setUploadStatus('idle'), 3000)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed'
      setError(errorMessage)
      setUploadStatus('error')
      setStatusMessage(errorMessage)
    }
  }

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
          dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          onChange={handleChange}
          accept=".pdf,.docx,.txt"
          className="hidden"
        />

        {uploadStatus === 'idle' && (
          <>
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-gray-700 mb-1">Upload Documents</h3>
            <p className="text-sm text-gray-500 mb-4">Drag and drop or click to select PDF, DOCX, or TXT files</p>
            <button
              onClick={() => inputRef.current?.click()}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Choose File
            </button>
          </>
        )}

        {uploadStatus === 'uploading' && (
          <div className="flex items-center justify-center gap-2">
            <div className="animate-spin">
              <Upload className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-gray-700 font-semibold">{statusMessage}</p>
          </div>
        )}

        {uploadStatus === 'success' && (
          <div className="flex items-center justify-center gap-2">
            <CheckCircle className="w-6 h-6 text-green-500" />
            <p className="text-gray-700 font-semibold">{statusMessage}</p>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div className="flex items-center justify-center gap-2">
            <AlertCircle className="w-6 h-6 text-red-500" />
            <p className="text-gray-700 font-semibold">{statusMessage}</p>
          </div>
        )}
      </div>
    </div>
  )
}
