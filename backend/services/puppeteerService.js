const puppeteer = require('puppeteer');

/**
 * Generates a professional anthology PDF using Puppeteer
 */
const generateAnthologyPDF = async (project, manuscripts) => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Sort manuscripts by chapter number or title
  const sortedManuscripts = manuscripts
    .filter(m => m.status === 'Approved')
    .sort((a, b) => (a.chapterNumber || 0) - (b.chapterNumber || 0));

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Lora:ital,wght@0,400;0,700;1,400&display=swap');
        body { font-family: 'Lora', serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .page-break { page-break-after: always; }
        .cover { height: 100vh; display: flex; flex-direction: column; justify-content: center; text-align: center; background: ${project.coverColor || '#6366f1'}; color: white; }
        .cover h1 { font-family: 'Playfair Display', serif; font-size: 48px; margin-bottom: 10px; }
        .cover p { font-size: 20px; opacity: 0.9; }
        .toc { padding: 50px; }
        .toc h2 { font-family: 'Playfair Display', serif; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .toc-item { display: flex; justify-content: space-between; margin: 15px 0; font-weight: bold; }
        .chapter { padding: 50px; }
        .chapter-header { text-align: center; margin-bottom: 50px; }
        .chapter-num { font-size: 14px; text-transform: uppercase; letter-spacing: 2px; color: #666; }
        .chapter-title { font-family: 'Playfair Display', serif; font-size: 32px; margin: 10px 0; }
        .chapter-author { font-style: italic; color: #444; }
        .content { font-size: 12pt; text-align: justify; text-indent: 2em; }
        .content p { margin-bottom: 1.5em; }
        @page { margin: 1in; }
      </style>
    </head>
    <body>
      <div class="cover page-break">
        <h1>${project.title}</h1>
        <p>${project.genre}</p>
        <div style="margin-top: 50px; font-size: 16px;">An Anthology Collection</div>
      </div>

      <div class="toc page-break">
        <h2>Table of Contents</h2>
        ${sortedManuscripts.map((m, i) => `
          <div class="toc-item">
            <span>Chapter ${i + 1}: ${m.title}</span>
            <span>By ${m.author.name}</span>
          </div>
        `).join('')}
      </div>

      ${sortedManuscripts.map((m, i) => `
        <div class="chapter page-break">
          <div class="chapter-header">
            <div class="chapter-num">Chapter ${i + 1}</div>
            <div class="chapter-title">${m.title}</div>
            <div class="chapter-author">By ${m.author.name}</div>
          </div>
          <div class="content">
            ${m.content}
          </div>
        </div>
      `).join('')}
    </body>
    </html>
  `;

  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdf = await page.pdf({
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate: `
      <div style="font-size: 10px; width: 100%; text-align: center; font-family: serif; color: #999;">
        <span class="pageNumber"></span>
      </div>
    `,
    margin: { top: '80px', bottom: '80px', left: '50px', right: '50px' }
  });

  await browser.close();
  return pdf;
};

module.exports = { generateAnthologyPDF };
