import fs from 'fs';
import path from 'path';

function walkSync(dir: string, filelist: string[] = []) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      filelist = walkSync(filepath, filelist);
    } else {
      if (filepath.endsWith('.ts') || filepath.endsWith('.tsx') || filepath.endsWith('.css')) {
        filelist.push(filepath);
      }
    }
  });
  return filelist;
}

function convert() {
  const files = walkSync('src');
  files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // bg colors
    content = content.replace(/\bbg-slate-950\b/g, 'bg-slate-50 dark:bg-slate-950');
    content = content.replace(/\bbg-slate-900\b/g, 'bg-white dark:bg-slate-900');
    content = content.replace(/\bbg-slate-800\b/g, 'bg-slate-100 dark:bg-slate-800');
    content = content.replace(/\bbg-\[\#0a0e17\]\b/g, 'bg-slate-50 dark:bg-[#0a0e17]');
    content = content.replace(/\bbg-\[\#0f1420\]\/80\b/g, 'bg-white/80 dark:bg-[#0f1420]/80');
    
    // text colors
    content = content.replace(/\btext-white\b/g, 'text-slate-900 dark:text-white');
    content = content.replace(/\btext-slate-200\b/g, 'text-slate-800 dark:text-slate-200');
    content = content.replace(/\btext-slate-300\b/g, 'text-slate-700 dark:text-slate-300');
    content = content.replace(/\btext-slate-400\b/g, 'text-slate-500 dark:text-slate-400');
    content = content.replace(/\btext-slate-500\b/g, 'text-slate-400 dark:text-slate-500');
    
    // borders
    content = content.replace(/\bborder-slate-800\b/g, 'border-slate-200 dark:border-slate-800');
    content = content.replace(/\bborder-slate-700\b/g, 'border-slate-300 dark:border-slate-700');
    
    // divide
    content = content.replace(/\bdivide-slate-800\b/g, 'divide-slate-200 dark:divide-slate-800');
    
    fs.writeFileSync(file, content);
  });
}
convert();
