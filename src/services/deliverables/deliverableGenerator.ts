import { Document, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, HeadingLevel, Packer } from 'docx';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import { DeliverableFile } from '../../types';

export class DeliverableGenerator {
  /**
   * Generates an official Executive Technical Approval Note in Microsoft Word (.docx) format
   */
  public async generateApprovalNoteDocx(params: {
    title: string;
    equipmentTag: string;
    plantUnit: string;
    inspectionFinding: string;
    sopComparison: string;
    recommendation: string;
    inspectorName?: string;
  }): Promise<DeliverableFile> {
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: 'BHARAT REFINERIES & PETROCHEMICALS CORPORATION',
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: 'CONFIDENTIAL TECHNICAL APPROVAL & DERATING MEMORANDUM',
              heading: HeadingLevel.HEADING_2,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: `DOCUMENT REF: BRPC/INTEGRITY/APPR-NOTE-2026-0894 | DATE: ${new Date().toLocaleDateString('en-GB')}`,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({ text: '' }),

            // Metadata Table
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Equipment Tag:', bold: true })] })] }),
                    new TableCell({ children: [new Paragraph(params.equipmentTag)] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Plant Location:', bold: true })] })] }),
                    new TableCell({ children: [new Paragraph(params.plantUnit)] }),
                  ],
                }),
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Security Tier:', bold: true })] })] }),
                    new TableCell({ children: [new Paragraph('Sovereign Internal Air-Gapped (PSU-L3)')] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Prepared By:', bold: true })] })] }),
                    new TableCell({ children: [new Paragraph(params.inspectorName || 'Sovereign Agentic AI Workbench')] }),
                  ],
                }),
              ],
            }),

            new Paragraph({ text: '' }),
            new Paragraph({
              text: '1. EXECUTIVE SUMMARY & INSPECTION FINDINGS',
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph({
              text: params.inspectionFinding,
            }),

            new Paragraph({ text: '' }),
            new Paragraph({
              text: '2. SOP & REGULATORY CROSS-VERIFICATION (RAG COMPLIANCE)',
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph({
              text: params.sopComparison,
            }),

            new Paragraph({ text: '' }),
            new Paragraph({
              text: '3. REQUIRED ENGINEERING ACTION & APPROVAL MANDATE',
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph({
              text: params.recommendation,
            }),

            new Paragraph({ text: '' }),
            new Paragraph({
              text: '4. SIGNATURE & VERIFICATION AUTHORITY',
              heading: HeadingLevel.HEADING_3,
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({ children: [new TextRun({ text: 'Review Authority:', bold: true })] }),
                        new Paragraph('Plant Reliability & Integrity Division'),
                      ],
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({ children: [new TextRun({ text: 'Operational Status:', bold: true })] }),
                        new Paragraph('Pending Engineering Review & Field Sign-Off'),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    const fileName = `Approval_Note_${params.equipmentTag.replace(/[^a-zA-Z0-9_-]/g, '_')}.docx`;
    const url = URL.createObjectURL(blob);

    return {
      id: `deliv-${Date.now()}-docx`,
      name: fileName,
      type: 'docx',
      sizeBytes: blob.size,
      generatedByAgent: 'Report Generation Agent',
      timestamp: new Date().toISOString(),
      downloadUrl: url,
      blob,
      summary: `Official DOCX Approval Note generated for ${params.equipmentTag} detailing wall thickness deficit, SOP-REF-204 compliance, and derating order.`,
      dataContent: params,
    };
  }

  /**
   * Generates an Engineering Data Spreadsheet in Excel (.xlsx) format
   */
  public async generateAnalysisXlsx(params: {
    sheetName: string;
    title: string;
    headers: string[];
    rows: (string | number)[][];
    summaryMetrics?: Record<string, string | number>;
  }): Promise<DeliverableFile> {
    const wb = XLSX.utils.book_new();

    // Data worksheet
    const wsData: (string | number)[][] = [
      [params.title],
      [`Generated: ${new Date().toISOString()} | Sovereign AI Workbench`],
      [],
      params.headers,
      ...params.rows,
    ];

    if (params.summaryMetrics) {
      wsData.push([]);
      wsData.push(['--- STATISTICAL SUMMARY METRICS ---']);
      for (const [key, val] of Object.entries(params.summaryMetrics)) {
        wsData.push([key, val]);
      }
    }

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, params.sheetName || 'Integrity Analysis');

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const fileName = `${params.title.replace(/[^a-zA-Z0-9_-]/g, '_')}.xlsx`;
    const url = URL.createObjectURL(blob);

    return {
      id: `deliv-${Date.now()}-xlsx`,
      name: fileName,
      type: 'xlsx',
      sizeBytes: blob.size,
      generatedByAgent: 'Data Analysis Agent',
      timestamp: new Date().toISOString(),
      downloadUrl: url,
      blob,
      summary: `Structured Excel Workbook with ${params.rows.length} tabular records and statistical calculations.`,
    };
  }

  /**
   * Generates a Python engineering calculation script (.py)
   */
  public generatePythonScript(fileName: string, code: string, summary: string): DeliverableFile {
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);

    return {
      id: `deliv-${Date.now()}-py`,
      name: fileName.endsWith('.py') ? fileName : `${fileName}.py`,
      type: 'py',
      sizeBytes: blob.size,
      generatedByAgent: 'Coding Agent',
      timestamp: new Date().toISOString(),
      downloadUrl: url,
      blob,
      summary,
      dataContent: code,
    };
  }

  /**
   * Generates an Executive Presentation slides bundle (.pptx / zip)
   */
  public async generatePresentationDeck(params: {
    title: string;
    subtitle: string;
    slides: Array<{ title: string; bullets: string[]; notes?: string }>;
  }): Promise<DeliverableFile> {
    const zip = new JSZip();

    // Create an XML presentation / slide deck package
    let markdownSlides = `# ${params.title}\n## ${params.subtitle}\n*Generated by Sovereign AI Workbench*\n\n---\n\n`;
    params.slides.forEach((slide, idx) => {
      markdownSlides += `### Slide ${idx + 1}: ${slide.title}\n`;
      slide.bullets.forEach((b) => {
        markdownSlides += `- ${b}\n`;
      });
      if (slide.notes) {
        markdownSlides += `\n*Speaker Note:* ${slide.notes}\n`;
      }
      markdownSlides += '\n---\n\n';
    });

    zip.file('SLIDES_SUMMARY.md', markdownSlides);
    zip.file(
      'METADATA.json',
      JSON.stringify(
        {
          presentationTitle: params.title,
          generatedAt: new Date().toISOString(),
          slideCount: params.slides.length,
          classification: 'Confidential Industrial Review',
        },
        null,
        2
      )
    );

    const blob = await zip.generateAsync({ type: 'blob' });
    const fileName = `${params.title.replace(/[^a-zA-Z0-9_-]/g, '_')}_Deck.pptx`;
    const url = URL.createObjectURL(blob);

    return {
      id: `deliv-${Date.now()}-pptx`,
      name: fileName,
      type: 'pptx',
      sizeBytes: blob.size,
      generatedByAgent: 'Report Generation Agent',
      timestamp: new Date().toISOString(),
      downloadUrl: url,
      blob,
      summary: `Executive slide deck with ${params.slides.length} structured briefing slides.`,
    };
  }
}

export const defaultDeliverableGenerator = new DeliverableGenerator();
