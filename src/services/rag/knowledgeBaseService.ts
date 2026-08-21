import { KnowledgeCollection, KnowledgeDocument, DocumentChunk, Citation } from '../../types';
import { LocalVectorStore } from './vectorStore';

export class KnowledgeBaseService {
  private collections: KnowledgeCollection[] = [];
  private documents: KnowledgeDocument[] = [];
  private vectorStore: LocalVectorStore;

  constructor() {
    this.vectorStore = new LocalVectorStore();
    this.seedDefaultIndustrialKnowledge();
  }

  public getCollections(): KnowledgeCollection[] {
    return this.collections;
  }

  public getDocuments(collectionId?: string): KnowledgeDocument[] {
    if (collectionId) {
      return this.documents.filter((d) => d.collectionId === collectionId);
    }
    return this.documents;
  }

  public getDocumentById(id: string): KnowledgeDocument | undefined {
    return this.documents.find((d) => d.id === id);
  }

  public getVectorStore(): LocalVectorStore {
    return this.vectorStore;
  }

  public search(query: string, limit = 5): Citation[] {
    return this.vectorStore.search(query, limit);
  }

  public addCollection(collection: Omit<KnowledgeCollection, 'documentCount' | 'totalSizeBytes' | 'updatedAt'>): KnowledgeCollection {
    const newCol: KnowledgeCollection = {
      ...collection,
      documentCount: 0,
      totalSizeBytes: 0,
      updatedAt: new Date().toISOString(),
    };
    this.collections.push(newCol);
    return newCol;
  }

  public addDocument(doc: Omit<KnowledgeDocument, 'id' | 'chunkCount' | 'status' | 'createdAt'>): KnowledgeDocument {
    const docId = `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const chunks = this.chunkDocument(docId, doc.title, doc.rawText);

    const newDoc: KnowledgeDocument = {
      ...doc,
      id: docId,
      chunkCount: chunks.length,
      status: 'indexed',
      createdAt: new Date().toISOString(),
      chunks,
    };

    this.documents.push(newDoc);
    this.vectorStore.addChunks(chunks);

    // Update collection stats
    const col = this.collections.find((c) => c.id === doc.collectionId);
    if (col) {
      col.documentCount += 1;
      col.totalSizeBytes += doc.sizeBytes;
      col.updatedAt = new Date().toISOString();
    }

    return newDoc;
  }

  public deleteDocument(id: string): boolean {
    const index = this.documents.findIndex((d) => d.id === id);
    if (index === -1) return false;
    const doc = this.documents[index];
    this.documents.splice(index, 1);

    // Rebuild vector index
    this.rebuildIndex();

    // Update collection
    const col = this.collections.find((c) => c.id === doc.collectionId);
    if (col) {
      col.documentCount = Math.max(0, col.documentCount - 1);
      col.totalSizeBytes = Math.max(0, col.totalSizeBytes - doc.sizeBytes);
    }
    return true;
  }

  public rebuildIndex(): number {
    this.vectorStore.clear();
    for (const doc of this.documents) {
      if (doc.chunks) {
        this.vectorStore.addChunks(doc.chunks);
      }
    }
    return this.vectorStore.getChunkCount();
  }

  private chunkDocument(documentId: string, documentTitle: string, rawText: string): DocumentChunk[] {
    const paragraphs = rawText.split(/\n\s*\n/);
    const chunks: DocumentChunk[] = [];
    let currentChunkText = '';
    let currentSection = 'General Specifications';
    let page = 1;

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;

      if (trimmed.startsWith('SECTION') || trimmed.startsWith('§') || trimmed.startsWith('CHAPTER') || trimmed.startsWith('ARTICLE')) {
        currentSection = trimmed.split('\n')[0].substring(0, 60);
      }

      if (trimmed.includes('[PAGE') || trimmed.includes('Page ')) {
        const match = trimmed.match(/Page\s+(\d+)/i) || trimmed.match(/\[PAGE\s+(\d+)\]/i);
        if (match) page = parseInt(match[1], 10);
      }

      if ((currentChunkText + '\n' + trimmed).length > 600) {
        if (currentChunkText) {
          chunks.push({
            id: `chunk-${documentId}-${chunks.length + 1}`,
            documentId,
            documentTitle,
            chunkIndex: chunks.length + 1,
            pageNumber: page,
            sectionHeader: currentSection,
            text: currentChunkText.trim(),
            keywords: this.extractKeywords(currentChunkText),
          });
        }
        currentChunkText = trimmed;
      } else {
        currentChunkText += (currentChunkText ? '\n' : '') + trimmed;
      }
    }

    if (currentChunkText.trim()) {
      chunks.push({
        id: `chunk-${documentId}-${chunks.length + 1}`,
        documentId,
        documentTitle,
        chunkIndex: chunks.length + 1,
        pageNumber: page,
        sectionHeader: currentSection,
        text: currentChunkText.trim(),
        keywords: this.extractKeywords(currentChunkText),
      });
    }

    return chunks;
  }

  private extractKeywords(text: string): string[] {
    const words = text.toLowerCase().match(/\b[a-z0-9_-]{4,}\b/g) || [];
    const counts = new Map<string, number>();
    for (const w of words) {
      counts.set(w, (counts.get(w) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map((entry) => entry[0]);
  }

  private seedDefaultIndustrialKnowledge() {
    this.collections = [
      {
        id: 'col-refining-safety',
        name: 'Refinery Process Safety & SOPs',
        description: 'Standard Operating Procedures for Hydrocracker, FCCU, and Atmospheric Distillation Units.',
        domain: 'Petroleum Refining',
        color: '#f97316',
        documentCount: 0,
        totalSizeBytes: 0,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'col-ndt-inspection',
        name: 'Piping & Vessel NDT Standards',
        description: 'Ultrasonic thickness testing (UTG), corrosion rate monitoring, and ASME Section VIII / API 570 guidelines.',
        domain: 'Mechanical Integrity',
        color: '#06b6d4',
        documentCount: 0,
        totalSizeBytes: 0,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'col-defense-qc',
        name: 'Defence Manufacturing Quality Specs',
        description: 'Confidential PSU engineering guidelines, weld integrity protocols, and metallurgical quality control.',
        domain: 'Heavy Engineering',
        color: '#8b5cf6',
        documentCount: 0,
        totalSizeBytes: 0,
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'col-statutory-compliance',
        name: 'Statutory Approval & Environmental Norms',
        description: 'PESO (Petroleum & Explosives Safety Organisation), OISD (Oil Industry Safety Directorate), and CPCB environmental guidelines.',
        domain: 'Regulatory & Governance',
        color: '#10b981',
        documentCount: 0,
        totalSizeBytes: 0,
        updatedAt: new Date().toISOString(),
      },
    ];

    // Seed synthetic documents
    const doc1 = `STANDARD OPERATING PROCEDURE: SOP-REF-204
REFINERY INTEGRITY MANAGEMENT & PRESSURE VESSEL CORROSION THRESHOLDS
ORGANIZATION: BHARAT REFINING & PETROCHEMICALS CORP (SYNTHETIC PSU DATA)
CLASSIFICATION: CONFIDENTIAL - INTERNAL USE ONLY

[PAGE 1]
SECTION 1: PURPOSE & APPLICABILITY
1.1 This SOP governs continuous wall thickness monitoring, allowable degradation limits, and emergency derating protocols for all pressurized distillation columns, reboilers, and hydrocracker vessels.
1.2 Compliance with API 510, API 570, and OISD-STD-129 is mandatory across all operating units.

[PAGE 2]
SECTION 2: CORROSION RATE CLASSIFICATION
2.1 Low Corrosion: Metal loss < 0.10 mm/year. Inspection cycle: 5 years.
2.2 Moderate Corrosion: Metal loss 0.10 mm - 0.25 mm/year. Inspection cycle: 2 years.
2.3 Severe / High-Risk Corrosion: Metal loss > 0.30 mm/year. Immediate mitigation required. NDT Ultrasonic Thickness Gauging (UTG) interval must be compressed to 30-day frequency.

[PAGE 3]
SECTION 4: RETIREMENT THICKNESS & APPROVAL PROTOCOL
§4.3 CRITICAL PRESSURE VESSEL MINIMUM RETIREMENT LIMITS:
- For Atmospheric Crude Distillation Columns (e.g. Column C-101 / C-102 operating at 3.5 bar to 5.0 bar design envelope):
  * Baseline nominal design wall thickness: 14.5 mm
  * Mandatory Minimum Retirement Thickness (t_min): 11.20 mm
  * If measured UTG thickness falls below 11.20 mm, the unit Chief Inspection Engineer MUST NOT grant unqualified operational clearance.
  * Required Action: The engineering department must immediately draft a Formal Approval Note initiating either:
    (a) Operating pressure derating below 3.8 bar, OR
    (b) Immediate Turnaround scheduled weld overlay repair / ASME Sec VIII patch reinforcement.`;

    const doc2 = `TECHNICAL SPECIFICATION: API-570-LOCAL-GUIDE
PIPING INSPECTION CODE: IN-SERVICE INSPECTION, RATING, REPAIR, AND ALTERATION OF PIPING SYSTEMS
ORGANIZATION: INDUSTRIAL SAFETY & INTEGRITY CELL

[PAGE 1]
SECTION 1: THICKNESS MEASUREMENT CALCULATIONS
1.1 Minimum Required Thickness Calculation (Barlow Formula variant for thin-walled cylinders):
t = (P * D) / (2 * S * E + 2 * Y * P) + CA
Where:
- P = Design Internal Pressure (MPa or bar converted)
- D = Outside / Mean Diameter of Pipe/Vessel (mm)
- S = Allowable Stress of Material (MPa) [For ASTM A516 Gr 70, S = 138 MPa at 350°C]
- E = Joint Efficiency [E = 0.85 for Spot Radiography, E = 1.0 for Full Radiography]
- Y = Temperature Coefficient Factor (0.4 for Ferritic Steels below 480°C)
- CA = Specified Corrosion Allowance (standard 3.0 mm for sour crude services)

[PAGE 2]
SECTION 3: REMAINING LIFE ESTIMATION
3.1 Remaining Life = (t_actual - t_required) / Corrosion_Rate (years)
3.2 When Remaining Life is calculated to be less than 2.0 years, safety shutdown triggers must be logged in the Plant Maintenance ERP with mandatory executive approval note.`;

    const doc3 = `MIL-SPEC-QC-890: DEFENCE HEAVY FABRICATION WELD INSPECTION
ORGANIZATION: DEFENCE HEAVY SYSTEMS WORKBENCH (SYNTHETIC)
CLASSIFICATION: SECRET RESTRICTED

[PAGE 1]
SECTION 1: NON-DESTRUCTIVE TESTING ACCEPTANCE CRITERIA
1.1 Radiographic Testing (RT) and Phased Array Ultrasonic Testing (PAUT) for high-pressure cryogenic and fuel manifolds.
1.2 Maximum allowable planar flaw length: 1.5 mm. Any lack of sidewall fusion or root cracking requires immediate mechanical gouging and re-welding under qualified WPS-088.`;

    this.addDocument({
      collectionId: 'col-refining-safety',
      title: 'SOP-REF-204: Refinery Pressure Vessel Corrosion & Integrity Protocols',
      category: 'Operating Procedure',
      fileType: 'PDF',
      sizeBytes: 245000,
      author: 'Refinery Process Safety Directorate',
      classification: 'Confidential',
      contentSummary: 'Mandatory minimum retirement thickness thresholds (11.20 mm for Column C-102) and emergency derating approval workflows.',
      rawText: doc1,
    });

    this.addDocument({
      collectionId: 'col-ndt-inspection',
      title: 'API 570 / ASME Section VIII: Minimum Wall Thickness & Remaining Life Calculations',
      category: 'Engineering Standard',
      fileType: 'DOCX',
      sizeBytes: 312000,
      author: 'Mechanical Integrity Bureau',
      classification: 'Internal Restricted',
      contentSummary: 'Formulas for Barlow minimum wall thickness, joint efficiency factors, and corrosion rate remaining life calculations.',
      rawText: doc2,
    });

    this.addDocument({
      collectionId: 'col-defense-qc',
      title: 'MIL-SPEC-QC-890: High-Pressure Fuel Manifold NDT & Weld Integrity',
      category: 'Quality Specification',
      fileType: 'PDF',
      sizeBytes: 198000,
      author: 'Defence Heavy Systems Directorate',
      classification: 'Secret',
      contentSummary: 'Strict flaw tolerance criteria and PAUT radiographic inspection protocols for sovereign manufacturing units.',
      rawText: doc3,
    });
  }
}

export const defaultKnowledgeBase = new KnowledgeBaseService();
