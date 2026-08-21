import React, { useState } from 'react';
import {
  Database,
  Search,
  Plus,
  FileText,
  Trash2,
  RefreshCw,
  FolderLock,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { defaultKnowledgeBase } from '../../services/rag/knowledgeBaseService';
import { KnowledgeCollection, KnowledgeDocument, Citation } from '../../types';

export const KnowledgeBaseView: React.FC = () => {
  const [collections, setCollections] = useState<KnowledgeCollection[]>(defaultKnowledgeBase.getCollections());
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>(collections[0]?.id || '');
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(defaultKnowledgeBase.getDocuments());
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Citation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument | null>(documents[0] || null);

  // New Document Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Operating Standard');
  const [newClassification, setNewClassification] = useState<'Confidential' | 'Secret' | 'Internal Restricted'>('Confidential');
  const [newContent, setNewContent] = useState('');

  const currentDocs = documents.filter((d) => !selectedCollectionId || d.collectionId === selectedCollectionId);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const results = defaultKnowledgeBase.search(searchQuery, 4);
    setSearchResults(results);
    setIsSearching(false);
  };

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const added = defaultKnowledgeBase.addDocument({
      collectionId: selectedCollectionId || collections[0].id,
      title: newTitle,
      category: newCategory,
      fileType: 'PDF/TXT',
      sizeBytes: newContent.length * 2,
      author: 'Refinery Technical Cell',
      classification: newClassification,
      contentSummary: newContent.substring(0, 140) + '...',
      rawText: newContent,
    });

    setDocuments([...defaultKnowledgeBase.getDocuments()]);
    setCollections([...defaultKnowledgeBase.getCollections()]);
    setSelectedDoc(added);
    setShowAddModal(false);
    setNewTitle('');
    setNewContent('');
  };

  const handleDeleteDoc = (id: string) => {
    defaultKnowledgeBase.deleteDocument(id);
    setDocuments([...defaultKnowledgeBase.getDocuments()]);
    setCollections([...defaultKnowledgeBase.getCollections()]);
    if (selectedDoc?.id === id) {
      setSelectedDoc(null);
    }
  };

  const handleRebuildIndex = () => {
    const chunkCount = defaultKnowledgeBase.rebuildIndex();
    alert(`Local Vector & BM25 Index rebuilt successfully with ${chunkCount} chunks. 0 external network calls.`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">On-Premise Knowledge Base (Local RAG)</h1>
          </div>
          <p className="text-xs text-slate-400">
            Strictly local vector store & hybrid BM25 index. Ingests confidential SOPs, engineering codes, and manuals without cloud embeddings.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRebuildIndex}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-mono transition-all flex items-center space-x-2 border border-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
            <span>REINDEX ALL</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center space-x-2 shadow cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>INGEST DOCUMENT</span>
          </button>
        </div>
      </div>

      {/* Collection Pills Bar */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCollectionId('')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
            !selectedCollectionId
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold'
              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
          }`}
        >
          All Collections ({documents.length})
        </button>
        {collections.map((col) => (
          <button
            key={col.id}
            onClick={() => setSelectedCollectionId(col.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all flex items-center space-x-2 cursor-pointer ${
              selectedCollectionId === col.id
                ? 'bg-slate-800 text-white border border-slate-600 font-bold shadow'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: col.color }}></span>
            <span>{col.name}</span>
            <span className="text-[10px] text-slate-500">({col.documentCount})</span>
          </button>
        ))}
      </div>

      {/* Live Vector Search Playground */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white tracking-tight">
              Interactive Hybrid Vector & Semantic Retrieval Tester
            </h2>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
            LOCAL COSINE + BM25
          </span>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Type query to test local RAG retrieval (e.g. 'Column C-102 retirement thickness SOP-REF-204')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500 font-mono"
          />
          <button
            type="submit"
            disabled={isSearching}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-xl text-xs font-mono font-bold flex items-center space-x-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>SEARCH</span>
          </button>
        </form>

        {searchResults.length > 0 && (
          <div className="pt-2 border-t border-slate-800 space-y-2.5">
            <p className="text-[11px] font-mono text-slate-400">
              Retrieved {searchResults.length} Citations with Exact Source Grounding:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {searchResults.map((res, idx) => (
                <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200 truncate max-w-[200px]">{res.documentTitle}</span>
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800">
                      Score: {(res.similarityScore * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono flex items-center space-x-2">
                    <span>Section: {res.section}</span>
                    {res.pageNumber && <span>• Page {res.pageNumber}</span>}
                  </div>
                  <p className="text-slate-300 font-mono text-[11px] bg-slate-900/80 p-2 rounded border border-slate-800/80 italic">
                    "{res.snippet}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Documents List & Chunk Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Document Cards (5 cols) */}
        <div className="lg:col-span-5 space-y-2.5">
          <h2 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
            Indexed Confidential Documents ({currentDocs.length})
          </h2>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {currentDocs.map((doc) => {
              const isSelected = selectedDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-slate-800/90 border-emerald-500/80 shadow'
                      : 'bg-slate-900 border-slate-800 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-xs font-bold text-white leading-tight">{doc.title}</span>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800 shrink-0">
                      {doc.classification}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {doc.contentSummary}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-800">
                    <span>{doc.chunkCount} Chunks</span>
                    <span>{(doc.sizeBytes / 1024).toFixed(1)} KB</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteDoc(doc.id);
                      }}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Document Detailed Chunks & Text (7 cols) */}
        <div className="lg:col-span-7">
          {selectedDoc ? (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex items-start justify-between pb-3 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">{selectedDoc.title}</h3>
                  </div>
                  <div className="flex items-center space-x-2 text-[11px] text-slate-400 font-mono">
                    <span>Category: {selectedDoc.category}</span>
                    <span>•</span>
                    <span>Author: {selectedDoc.author}</span>
                  </div>
                </div>

                <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {selectedDoc.chunkCount} Chunks Indexed
                </span>
              </div>

              {/* Chunks Inspector */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
                  Chunk Segments & Keyword Embeddings
                </h4>

                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {selectedDoc.chunks?.map((chunk) => (
                    <div
                      key={chunk.id}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span className="font-bold text-slate-300">{chunk.sectionHeader}</span>
                        {chunk.pageNumber && <span>Page {chunk.pageNumber}</span>}
                      </div>

                      <p className="text-slate-300 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                        {chunk.text}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-1">
                        {chunk.keywords.map((kw, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800 text-[10px] font-mono"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-500">
              <p>Select a document to inspect indexed chunks.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Ingest Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Ingest Confidential Standard / SOP</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddDocument} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Document Title & Code:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SOP-PWR-502: Superheater Boiler Tube Inspection Norms"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Category:</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Classification:</label>
                  <select
                    value={newClassification}
                    onChange={(e) => setNewClassification(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 outline-none focus:border-emerald-500 font-mono"
                  >
                    <option value="Confidential">Confidential</option>
                    <option value="Secret">Secret</option>
                    <option value="Internal Restricted">Internal Restricted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Document Text / Operating Clauses:</label>
                <textarea
                  required
                  rows={6}
                  placeholder="Paste confidential procedure text with section headers (e.g. SECTION 1: ...)..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 outline-none focus:border-emerald-500 font-mono text-[11px]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-mono cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold font-mono cursor-pointer"
                >
                  Ingest & Index Locally
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
