/**
 * Prepares the clean `www/` directory AND syncs `android/app/src/main/assets/public/`
 * for Capacitor Android builds without duplicating `node_modules/` or `android/`.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const WWW = path.join(ROOT, 'www');
const ANDROID_PUBLIC = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'public');

const FILES_TO_COPY = [
  'index.html',
  'admin.html',
  'android-bridge.js',
  'printer-helper.js',
  'sound-helper.js',
  'manifest.json',
  'sw.js',
  'style.css',
  'app.js'
];

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function syncTarget(targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  for (const file of FILES_TO_COPY) {
    const srcFile = path.join(ROOT, file);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(targetDir, file));
    }
  }
  copyDirRecursive(path.join(ROOT, 'assets'), path.join(targetDir, 'assets'));
  copyDirRecursive(path.join(ROOT, 'admin'), path.join(targetDir, 'admin'));
}

syncTarget(WWW);
console.log('[prepare-www] Copied web assets to www/');

if (fs.existsSync(path.join(ROOT, 'android', 'app', 'src', 'main', 'assets'))) {
  syncTarget(ANDROID_PUBLIC);
  console.log('[prepare-www] Synced web assets to android/app/src/main/assets/public/');
}
