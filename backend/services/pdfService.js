const PDFDocument = require('pdfkit');
const { htmlToText } = require('html-to-text');

/**
 * Generate a professional anthology PDF from approved chapters
 * @param {Object} project - populated project document
 * @param {Array} manuscripts - sorted approved manuscript documents
 * @returns {Buffer} PDF buffer
 */
const generateAnthologyPDF = (project, manuscripts) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 72, bottom: 72, left: 90, right: 90 },
        info: {
          Title: project.title,
          Author: project.admin?.name || 'QuillNest',
          Subject: project.genre || 'Anthology',
          Creator: 'QuillNest Publishing Platform',
        },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const COLORS = {
        primary: '#4f46e5',
        dark: '#1e1b4b',
        muted: '#6b7280',
        border: '#e5e7eb',
      };

      // ── COVER PAGE ──────────────────────────────────────────────────────────
      doc.rect(0, 0, doc.page.width, doc.page.height).fill('#0f0f1a');
      doc.rect(0, 0, doc.page.width, 8).fill(COLORS.primary);
      doc.rect(0, doc.page.height - 8, doc.page.width, 8).fill(COLORS.primary);

      doc.fillColor('#ffffff').fontSize(48).font('Times-BoldItalic')
        .text(project.title, 90, 180, { align: 'center', width: doc.page.width - 180 });

      doc.fillColor(COLORS.primary).fontSize(14).font('Helvetica')
        .text(`A Collaborative Anthology`, { align: 'center' });

      doc.moveDown(0.5);
      doc.fillColor('#9ca3af').fontSize(12).font('Helvetica')
        .text(`Genre: ${project.genre || 'General'}`, { align: 'center' });

      doc.moveDown(3);
      doc.fillColor('#6b7280').fontSize(10)
        .text(`${manuscripts.length} Chapter${manuscripts.length !== 1 ? 's' : ''} · ${manuscripts.reduce((s, m) => s + (m.pageCount || 0), 0)} Pages`, { align: 'center' });

      if (project.deadline) {
        doc.fillColor('#6b7280').fontSize(10)
          .text(`Deadline: ${new Date(project.deadline).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, { align: 'center' });
      }

      doc.moveDown(6);
      doc.fillColor('#374151').fontSize(10)
        .text(`Compiled on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, { align: 'center' });
      doc.fillColor('#4f46e5').fontSize(10)
        .text('Powered by QuillNest', { align: 'center', link: 'https://quillnest.app' });

      // ── TABLE OF CONTENTS ───────────────────────────────────────────────────
      doc.addPage();

      const addHeader = (pageNum) => {
        doc.fillColor(COLORS.muted).fontSize(8).font('Helvetica')
          .text(project.title, 90, 36, { align: 'left' })
          .text(`Page ${pageNum}`, 90, 36, { align: 'right', width: doc.page.width - 180 });
        doc.moveTo(90, 50).lineTo(doc.page.width - 90, 50).strokeColor(COLORS.border).lineWidth(0.5).stroke();
      };

      addHeader('TOC');

      doc.fillColor(COLORS.dark).fontSize(28).font('Times-Bold')
        .text('Table of Contents', 90, 72, { align: 'left' });

      doc.moveTo(90, 110).lineTo(doc.page.width - 90, 110).strokeColor(COLORS.primary).lineWidth(2).stroke();
      doc.moveDown(2);

      manuscripts.forEach((ms, i) => {
        const chapterNum = i + 1;
        const authorName = ms.author?.name || 'Unknown Author';
        doc.fillColor(COLORS.dark).fontSize(13).font('Times-Roman')
          .text(`${chapterNum}. ${ms.chapterTitle}`, 90, doc.y, { continued: true, width: 350 });
        doc.fillColor(COLORS.muted).fontSize(11).font('Helvetica')
          .text(`......... ${chapterNum + 2}`, { align: 'right', width: doc.page.width - 180 });
        doc.fillColor(COLORS.muted).fontSize(10).font('Helvetica-Oblique')
          .text(`    by ${authorName}`, 90);
        doc.moveDown(0.4);
      });

      // ── CHAPTERS ─────────────────────────────────────────────────────────────
      manuscripts.forEach((ms, i) => {
        doc.addPage();
        const chapterNum = i + 1;
        addHeader(chapterNum + 2);

        // Chapter header
        doc.rect(90, 72, doc.page.width - 180, 4).fill(COLORS.primary);

        doc.fillColor(COLORS.muted).fontSize(11).font('Helvetica')
          .text(`CHAPTER ${chapterNum}`, 90, 90);

        doc.fillColor(COLORS.dark).fontSize(26).font('Times-BoldItalic')
          .text(ms.chapterTitle, 90, 108);

        doc.fillColor(COLORS.muted).fontSize(11).font('Helvetica-Oblique')
          .text(`by ${ms.author?.name || 'Unknown Author'}`, 90);

        if (ms.chapterDescription) {
          doc.moveDown(0.5);
          doc.fillColor(COLORS.muted).fontSize(10).font('Helvetica-Oblique')
            .text(`"${ms.chapterDescription}"`, { indent: 20 });
        }

        doc.moveTo(90, doc.y + 10).lineTo(doc.page.width - 90, doc.y + 10)
          .strokeColor(COLORS.border).lineWidth(0.5).stroke();
        doc.moveDown(1.5);

        // Convert HTML content to plain text
        const plainText = ms.content
          ? htmlToText(ms.content, {
              wordwrap: false,
              selectors: [
                { selector: 'a', options: { ignoreHref: true } },
                { selector: 'h1', options: { uppercase: false } },
                { selector: 'h2', options: { uppercase: false } },
                { selector: 'h3', options: { uppercase: false } },
              ],
            })
          : '(No content)';

        doc.fillColor('#111827').fontSize(12).font('Times-Roman')
          .text(plainText, 90, doc.y, {
            align: 'justify',
            lineGap: 4,
            paragraphGap: 10,
          });

        // Chapter footer
        doc.fillColor(COLORS.muted).fontSize(9).font('Helvetica')
          .text(`— End of Chapter ${chapterNum} —`, 90, doc.page.height - 60, { align: 'center', width: doc.page.width - 180 });
      });

      // ── COLOPHON PAGE ────────────────────────────────────────────────────────
      doc.addPage();
      doc.fillColor(COLORS.dark).fontSize(20).font('Times-BoldItalic')
        .text('About This Anthology', 90, 120);
      doc.moveTo(90, doc.y + 5).lineTo(doc.page.width - 90, doc.y + 5)
        .strokeColor(COLORS.primary).lineWidth(1).stroke();
      doc.moveDown(1);

      doc.fillColor('#374151').fontSize(12).font('Times-Roman')
        .text(project.description || 'A collaborative anthology created on QuillNest.', { align: 'justify' });

      doc.moveDown(2);
      doc.fillColor(COLORS.dark).fontSize(14).font('Times-Bold').text('Contributors');
      doc.moveDown(0.5);

      const authors = manuscripts.map((m) => m.author?.name).filter(Boolean);
      const uniqueAuthors = [...new Set(authors)];
      uniqueAuthors.forEach((name) => {
        doc.fillColor('#374151').fontSize(11).font('Times-Roman').text(`• ${name}`);
      });

      doc.moveDown(2);
      doc.fillColor(COLORS.muted).fontSize(9).font('Helvetica')
        .text(`© ${new Date().getFullYear()} ${project.admin?.name || 'QuillNest'} · All rights reserved`, { align: 'center' })
        .text('Created with QuillNest — Collaborative Anthology Platform', { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generateAnthologyPDF };
