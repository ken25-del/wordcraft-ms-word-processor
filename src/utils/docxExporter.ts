import mammoth from 'mammoth';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';

/**
 * Parses an uploaded .docx ArrayBuffer into clean HTML structure using mammoth.js
 */
export async function parseDocxFile(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const result = await mammoth.convertToHtml({ arrayBuffer });
    return result.value || '<p>Document was empty or could not be parsed.</p>';
  } catch (error) {
    console.error('Error parsing DOCX file:', error);
    throw new Error('Failed to parse .docx file. Please ensure it is a valid MS Word document.');
  }
}

/**
 * Converts editor HTML or plain text content into a native .docx Blob download
 */
export async function exportToDocx(htmlString: string, title = 'Document'): Promise<Blob> {
  // Parse simple HTML structure into docx Paragraphs and TextRuns
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlString;

  const docChildren: Paragraph[] = [];

  const children = Array.from(tempDiv.childNodes);

  if (children.length === 0 || !htmlString.trim()) {
    docChildren.push(
      new Paragraph({
        children: [new TextRun({ text: '', font: 'Calibri' })]
      })
    );
  } else {
    children.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tagName = el.tagName.toLowerCase();

        let headingLevel: typeof HeadingLevel[keyof typeof HeadingLevel] | undefined;
        if (tagName === 'h1') headingLevel = HeadingLevel.HEADING_1;
        if (tagName === 'h2') headingLevel = HeadingLevel.HEADING_2;
        if (tagName === 'h3') headingLevel = HeadingLevel.HEADING_3;

        // Extract align
        let alignment: any = AlignmentType.LEFT;
        if (el.style.textAlign === 'center') alignment = AlignmentType.CENTER;
        if (el.style.textAlign === 'right') alignment = AlignmentType.RIGHT;
        if (el.style.textAlign === 'justify') alignment = AlignmentType.JUSTIFIED;

        const runs: TextRun[] = [];

        // Traverse child nodes or text
        const parseChildRuns = (childNode: Node, isBold = false, isItalic = false, isUnderline = false) => {
          if (childNode.nodeType === Node.TEXT_NODE) {
            if (childNode.textContent) {
              runs.push(
                new TextRun({
                  text: childNode.textContent,
                  bold: isBold,
                  italics: isItalic,
                  underline: isUnderline ? {} : undefined,
                  font: 'Calibri'
                })
              );
            }
          } else if (childNode.nodeType === Node.ELEMENT_NODE) {
            const childEl = childNode as HTMLElement;
            const childTag = childEl.tagName.toLowerCase();
            const childBold = isBold || childTag === 'b' || childTag === 'strong';
            const childItalic = isItalic || childTag === 'i' || childTag === 'em';
            const childUnderline = isUnderline || childTag === 'u';

            childEl.childNodes.forEach((cn) => parseChildRuns(cn, childBold, childItalic, childUnderline));
          }
        };

        if (el.childNodes.length > 0) {
          el.childNodes.forEach((cn) => parseChildRuns(cn));
        } else if (el.textContent) {
          runs.push(new TextRun({ text: el.textContent, font: 'Calibri' }));
        }

        docChildren.push(
          new Paragraph({
            heading: headingLevel,
            alignment,
            children: runs.length > 0 ? runs : [new TextRun({ text: el.textContent || '' })]
          })
        );
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        docChildren.push(
          new Paragraph({
            children: [new TextRun({ text: node.textContent, font: 'Calibri' })]
          })
        );
      }
    });
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: docChildren
      }
    ]
  });

  return await Packer.toBlob(doc);
}
