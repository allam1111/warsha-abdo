const fs = require('fs');
const path = require('path');
const { Jimp } = require('jimp');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.match(/\.(jpg|jpeg|png)$/i));

console.log('Files to compress:', files.length, 'files');

async function compressAll() {
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    const sizeMB = (stat.size / 1024 / 1024).toFixed(2);
    process.stdout.write(`Processing: ${file} (${sizeMB} MB) ... `);
    
    try {
      const img = await Jimp.read(fullPath);
      
      // Resize if too wide (max 1200px)
      if (img.width > 1200) {
        img.resize({ w: 1200 });
      }
      
      // Always save as JPG with 70% quality
      const newName = file.replace(/\.png$/i, '.jpg');
      const newPath = path.join(dir, newName);
      
      await img.write(newPath, { quality: 70 });
      
      const newStat = fs.statSync(newPath);
      const newSizeMB = (newStat.size / 1024 / 1024).toFixed(2);
      console.log(`-> ${newSizeMB} MB ✓`);
      
      // Remove old PNG if converted
      if (newPath !== fullPath) {
        fs.unlinkSync(fullPath);
      }
    } catch(err) {
      console.log(`ERROR: ${err.message}`);
    }
  }
  console.log('\n✅ All done!');
}

compressAll();
