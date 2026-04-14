const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      if (!dirFile.includes('node_modules') && !dirFile.includes('.expo') && !dirFile.includes('.git') && !dirFile.includes('assets')) {
        filelist = walkSync(dirFile, filelist);
      }
    } else {
      if (dirFile.endsWith('.tsx') && !dirFile.includes('CustomText.tsx')) {
        filelist.push(dirFile);
      }
    }
  }
  return filelist;
};

const dirs = [path.join(process.cwd(), 'app'), path.join(process.cwd(), 'components')];
let files = [];
dirs.forEach(d => { if (fs.existsSync(d)) files = walkSync(d, files) });

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  if (content.includes('import') && content.includes('react-native') && /\bText\b/.test(content)) {
    content = content.replace(/(import\s+\{.*)\bText\b\s*,?\s*(.*\}\s+from\s+['"]react-native['"])/g, (match, p1, p2) => {
      let merged = p1 + p2;
      merged = merged.replace(/,\s*,/g, ',').replace(/\{\s*,/g, '{').replace(/,\s*\}/g, '}');
      return merged;
    });

    const aliasImport = `import Text from '@/components/CustomText';\n`;
    if (!content.includes(aliasImport)) {
        content = content.replace(/(import\s+.*from\s+['"]react-native['"];?)/, `$1\n${aliasImport}`);
    }
    
    fs.writeFileSync(file, content);
    console.log('Patched:', file);
  }
});
