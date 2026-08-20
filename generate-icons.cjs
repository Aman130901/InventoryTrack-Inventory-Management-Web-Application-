const fs = require('fs');
const path = require('path');

const files = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach(file => {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) walk(full);
    else if (full.endsWith('.tsx') || full.endsWith('.ts')) files.push(full);
  });
}
walk('src');

const iconNames = new Set();
files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const regex = /import\s+\{([^}]+)\}\s+from\s+['"]\.\/icons['"]/gs;
  let m;
  while ((m = regex.exec(content)) !== null) {
    m[1].split(/[\n,]/).forEach(n => {
      const trimmed = n.trim().replace(/as\s+\w+/, '').trim();
      if (trimmed) iconNames.add(trimmed);
    });
  }
});

const iconsList = Array.from(iconNames).sort();
console.log('Found icons:', iconsList);

let iconCode = `import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

const createIcon = (paths: React.ReactNode) => {
  const IconComponent = ({ size = 20, className = '', ...props }: IconProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {paths}
    </svg>
  );
  return IconComponent;
};

// --- Auto-generated Icon Components ---
`;

iconsList.forEach(name => {
  iconCode += `export const ${name} = createIcon(\n  <path d="M12 2v20M2 12h20" />\n);\n\n`;
});

fs.writeFileSync('src/components/icons.tsx', iconCode);
console.log('Generated src/components/icons.tsx with', iconsList.length, 'icons.');
