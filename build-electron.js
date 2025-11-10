const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Clean dist-electron directory
const distElectronDir = path.join(__dirname, 'dist-electron');
if (fs.existsSync(distElectronDir)) {
  fs.rmSync(distElectronDir, { recursive: true, force: true });
}

console.log('Building Electron main process...');

try {
  // Compile TypeScript
  execSync('npx tsc -p electron/tsconfig.json', { stdio: 'inherit' });
  
  console.log('✓ Electron main process built successfully!');
} catch (error) {
  console.error('✗ Failed to build Electron main process');
  process.exit(1);
}

