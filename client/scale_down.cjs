const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'src', 'pages');

const replacements = [
    { from: /text-6xl md:text-8xl/g, to: "text-5xl md:text-7xl" },
    { from: /text-8xl/g, to: "text-7xl" },
    { from: /text-6xl/g, to: "text-5xl" },
    { from: /text-5xl/g, to: "text-4xl" },
    { from: /text-4xl/g, to: "text-3xl" },
    { from: /text-3xl/g, to: "text-2xl" },
    { from: /text-2xl/g, to: "text-xl" },
    { from: /py-32/g, to: "py-24" },
    { from: /pt-32/g, to: "pt-24" },
    { from: /px-12 py-5 text-sm/g, to: "px-10 py-4 text-xs" },
    { from: /px-12 py-5/g, to: "px-10 py-4" },
    { from: /px-10 py-4 text-xs/g, to: "px-8 py-3 text-[10px]" },
    { from: /h-\[700px\]/g, to: "h-[500px]" },
    { from: /mt-32/g, to: "mt-24" },
    { from: /mb-32/g, to: "mb-24" },
    { from: /mb-20/g, to: "mb-16" },
    { from: /mb-16/g, to: "mb-12" },
    { from: /py-12/g, to: "py-10" },
    { from: /p-16 md:p-24/g, to: "p-12 md:p-16" },
    { from: /p-12 md:p-20/g, to: "p-10 md:p-16" },
    { from: /gap-y-16/g, to: "gap-y-12" },
    { from: /aspect-\[4\/5\]/g, to: "aspect-[3/4]" }, // slightly sleeker product cards
    { from: /text-lg/g, to: "text-base" }, // Scale down subheadings and titles slightly
    { from: /mb-8/g, to: "mb-6" },
    { from: /max-w-\[1600px\]/g, to: "max-w-[1440px]" },
    { from: /px-8 py-6/g, to: "px-8 py-4" }, // Navbar padding reduction
];

function processFiles(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processFiles(fullPath);
        } else if (fullPath.endsWith('.jsx')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;
            for (const rule of replacements) {
                content = content.replace(rule.from, rule.to);
            }
            if (content !== original) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${file}`);
            }
        }
    }
}

processFiles(pagesDir);
console.log('Scale down complete.');
