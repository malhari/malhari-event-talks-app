const fs = require('fs');
const path = require('path');

const talksDataPath = path.join(__dirname, 'talks.json');
const htmlTemplatePath = path.join(__dirname, 'public', 'index.html');
const cssPath = path.join(__dirname, 'public', 'style.css');
const jsPath = path.join(__dirname, 'public', 'script.js');
const outputPath = path.join(__dirname, 'dist', 'index.html');

// Create dist directory if it doesn't exist
if (!fs.existsSync(path.join(__dirname, 'dist'))) {
  fs.mkdirSync(path.join(__dirname, 'dist'));
}

Promise.all([
  fs.promises.readFile(talksDataPath, 'utf8'),
  fs.promises.readFile(htmlTemplatePath, 'utf8'),
  fs.promises.readFile(cssPath, 'utf8'),
  fs.promises.readFile(jsPath, 'utf8')
])
.then(([talksData, htmlTemplate, cssContent, jsContent]) => {
  // Inject CSS
  let outputHtml = htmlTemplate.replace(
    '<link rel="stylesheet" href="style.css">',
    `<style>${cssContent}</style>`
  );

  // Inject JavaScript and embedded talks data
  outputHtml = outputHtml.replace(
    '<script src="script.js"></script>',
    `<script>
      window.EMBEDDED_TALKS = ${talksData};
      ${jsContent}
    </script>`
  );

  return fs.promises.writeFile(outputPath, outputHtml, 'utf8');
})
.then(() => {
  console.log('Serverless index.html successfully compiled to dist/index.html');
})
.catch(err => {
  console.error('Error during compilation:', err);
});
