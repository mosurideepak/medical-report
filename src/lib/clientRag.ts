import { ChunkItem } from "../types";

export class ClientRAG {
  private chunks: ChunkItem[] = [];

  public buildIndex(text: string, chunkSize: number = 450, overlap: number = 80): ChunkItem[] {
    const rawChunks = this.splitText(text, chunkSize, overlap);
    this.chunks = rawChunks.map((chunkText, idx) => ({
      id: idx,
      text: chunkText.trim(),
      similarityScore: 0,
    }));
    return this.chunks;
  }

  public retrieve(query: string, topK: number = 4): ChunkItem[] {
    if (!this.chunks.length) return [];

    const queryTerms = query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2);

    const scored = this.chunks.map((chunk) => {
      const lower = chunk.text.toLowerCase();
      let matchCount = 0;
      let exactBonus = 0;

      for (const term of queryTerms) {
        if (lower.includes(term)) {
          matchCount += 1;
        }
      }

      // Bonus for medical terminology matches (e.g. cholesterol, abnormal, glucose, findings, summarize)
      if (
        query.toLowerCase().includes("abnormal") ||
        query.toLowerCase().includes("findings") ||
        query.toLowerCase().includes("summarize")
      ) {
        if (
          lower.includes("high") ||
          lower.includes("elevated") ||
          lower.includes("impression") ||
          lower.includes("recommendation")
        ) {
          exactBonus += 1.5;
        }
      }

      const score = queryTerms.length > 0 ? (matchCount + exactBonus) / (queryTerms.length + 1) : 0.5;

      return {
        ...chunk,
        similarityScore: Math.min(0.99, Math.max(0.15, score + 0.3)),
      };
    });

    scored.sort((a, b) => (b.similarityScore || 0) - (a.similarityScore || 0));
    return scored.slice(0, topK);
  }

  public formatContext(chunks: ChunkItem[]): string {
    if (!chunks.length) return "NO_RELEVANT_CONTEXT_FOUND";
    return chunks
      .map(
        (c, idx) =>
          `[Report Excerpt #${idx + 1} | Relevance: ${(c.similarityScore || 0.8).toFixed(2)}]\n${c.text}`
      )
      .join("\n\n");
  }

  private splitText(text: string, chunkSize: number, overlap: number): string[] {
    const separators = ["\n========================================================================================", "\n\n", "\n", ". ", " "];
    
    function splitRecursive(currentText: string, sepIndex: number): string[] {
      if (currentText.length <= chunkSize) {
        return [currentText];
      }
      if (sepIndex >= separators.length) {
        // Fallback hard split
        const pieces: string[] = [];
        for (let i = 0; i < currentText.length; i += chunkSize - overlap) {
          pieces.push(currentText.slice(i, i + chunkSize));
        }
        return pieces;
      }

      const sep = separators[sepIndex];
      const splits = currentText.split(sep);
      const chunks: string[] = [];
      let currentChunk = "";

      for (let i = 0; i < splits.length; i++) {
        const part = splits[i];
        if (!part) continue;

        if (currentChunk.length + part.length + sep.length <= chunkSize) {
          currentChunk += (currentChunk ? sep : "") + part;
        } else {
          if (currentChunk) {
            chunks.push(currentChunk);
          }
          if (part.length > chunkSize) {
            // Recurse on the large sub-part
            const subChunks = splitRecursive(part, sepIndex + 1);
            chunks.push(...subChunks);
            currentChunk = "";
          } else {
            currentChunk = part;
          }
        }
      }

      if (currentChunk) {
        chunks.push(currentChunk);
      }

      return chunks;
    }

    return splitRecursive(text, 0);
  }
}
