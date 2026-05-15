const { generateAnthologyPDF } = require('./backend/services/puppeteerService');

const mockProject = {
  title: 'Test Anthology',
  genre: 'Science Fiction',
  coverColor: '#6366f1'
};

const mockManuscripts = [
  {
    title: 'Chapter 1',
    content: '<p>This is a test content for the anthology.</p>',
    status: 'Approved',
    author: { name: 'Test Author' }
  }
];

async function test() {
  try {
    console.log('Generating test PDF...');
    const pdf = await generateAnthologyPDF(mockProject, mockManuscripts);
    console.log('PDF generated successfully. Size:', pdf.length, 'bytes');
    process.exit(0);
  } catch (err) {
    console.error('PDF generation failed:', err);
    process.exit(1);
  }
}

test();
