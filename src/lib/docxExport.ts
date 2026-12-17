import type { DocBlock } from '../types';

export function blocksToText(blocks: DocBlock[]): string {
  return blocks
    .map((block) => (block.uppercase ? block.text.toUpperCase() : block.text))
    .join('\n');
}

function safeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_').slice(0, 80);
}

export function makeDocFilename(shortTitle: string, dateValue?: string): string {
  const date = dateValue || new Date().toISOString().slice(0, 10);
  return safeFilename(`ПравоДом_${shortTitle}_${date}.docx`);
}

export async function buildDocxBlob(blocks: DocBlock[]): Promise<Blob> {
  const {
    AlignmentType,
    Document,
    Packer,
    Paragraph,
    TextRun,
  } = await import('docx');

  const alignmentMap = {
    left: AlignmentType.LEFT,
    right: AlignmentType.RIGHT,
    center: AlignmentType.CENTER,
    justify: AlignmentType.JUSTIFIED,
  } as const;

  const children = blocks.map((block) =>
    new Paragraph({
      alignment: alignmentMap[block.align],
      spacing: { after: block.spaceAfter ? 180 : 40, line: 360 },
      children: [
        new TextRun({
          text: block.uppercase ? block.text.toUpperCase() : block.text,
          bold: block.bold,
          italics: block.italic,
          font: 'Times New Roman',
          size: 24,
        }),
      ],
    }),
  );

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Times New Roman', size: 24 },
          paragraph: { spacing: { line: 360 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1000, right: 850, bottom: 1000, left: 1300 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadTextFile(text: string, filename: string): void {
  downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), filename);
}

export async function downloadDocx(blocks: DocBlock[], filename: string): Promise<void> {
  const blob = await buildDocxBlob(blocks);
  downloadBlob(blob, filename);
}
