import { DocumentChunk, Citation } from '../../types';

export class LocalVectorStore {
  private chunks: DocumentChunk[] = [];

  public addChunks(newChunks: DocumentChunk[]): void {
    this.chunks.push(...newChunks);
  }

  public clear(): void {
    this.chunks = [];
  }

  public getChunkCount(): number {
    return this.chunks.length;
  }

  public getAllChunks(): DocumentChunk[] {
    return this.chunks;
  }

  /**
   * Hybrid Vector & BM25 Keyword Search
   * Runs entirely local without any external embedding API
   */
  public search(query: string, limit = 4, minScore = 0.15): Citation[] {
    const queryTokens = this.tokenize(query);
    if (queryTokens.length === 0) return [];

    const scoredChunks = this.chunks.map((chunk) => {
      const chunkTokens = this.tokenize(chunk.text + ' ' + (chunk.sectionHeader || ''));
      
      // Compute BM25-style keyword overlap score
      let keywordHits = 0;
      for (const qToken of queryTokens) {
        if (chunkTokens.includes(qToken)) {
          keywordHits++;
        }
      }
      const keywordScore = queryTokens.length > 0 ? keywordHits / queryTokens.length : 0;

      // Compute simple local vector cosine similarity
      const cosScore = this.computeCosineSim(queryTokens, chunkTokens);
      const combinedScore = keywordScore * 0.6 + cosScore * 0.4;

      return {
        chunk,
        score: Math.min(0.99, Number((combinedScore + (keywordHits > 0 ? 0.2 : 0)).toFixed(3))),
      };
    });

    // Filter, sort and map to Citations
    return scoredChunks
      .filter((item) => item.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => ({
        documentId: item.chunk.documentId,
        documentTitle: item.chunk.documentTitle,
        pageNumber: item.chunk.pageNumber,
        section: item.chunk.sectionHeader,
        snippet: item.chunk.text.length > 280 ? item.chunk.text.substring(0, 280) + '...' : item.chunk.text,
        similarityScore: item.score,
      }));
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  }

  private computeCosineSim(vecA: string[], vecB: string[]): number {
    const setA = new Set(vecA);
    const setB = new Set(vecB);
    let intersection = 0;
    for (const item of setA) {
      if (setB.has(item)) intersection++;
    }
    const magnitude = Math.sqrt(setA.size) * Math.sqrt(setB.size);
    return magnitude === 0 ? 0 : intersection / magnitude;
  }
}

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'in', 'to', 'for', 'of', 'with', 'by', 'as', 'that', 'it', 'from', 'be', 'are', 'or', 'this'
]);
