import React, { useState } from 'react'
import { Search, Loader, AlertCircle } from 'lucide-react'
import { apiService } from '@/services/api'
import { SearchResult } from '@/types'

export const SearchPanel: React.FC = () => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!query.trim()) return

    setLoading(true)
    setError('')

    try {
      const data = await apiService.searchDocuments(query, 5)
      setResults(data.results)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Search failed'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search documents..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-red-700">
          <AlertCircle className="w-4 h-4" />
          <p>{error}</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-700">Results ({results.length})</h4>
          {results.map((result, idx) => (
            <div key={idx} className="p-3 bg-gray-50 rounded border border-gray-200">
              <p className="text-sm text-gray-700 mb-2">{result.document}</p>
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  {result.metadata?.source && <span>Source: {result.metadata.source}</span>}
                </div>
                <div className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                  Relevance: {(1 - result.distance).toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && results.length === 0 && query && !error && (
        <p className="text-sm text-gray-500 text-center py-4">No results found</p>
      )}
    </div>
  )
}
