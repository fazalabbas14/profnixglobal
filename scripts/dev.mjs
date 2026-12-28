import { spawn } from 'node:child_process';
import process from 'node:process';

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const procs = [
  spawn(npmCmd, ['--prefix', 'server', 'run', 'dev'], {
    stdio: 'inherit',
    shell: isWin,
    env: { ...process.env }
  }),
  spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
    stdio: 'inherit',
    shell: isWin,
    env: { ...process.env }
  })
];

let exiting = false;
function shutdown(code = 0) {
  if (exiting) return;
  exiting = true;
  for (const child of procs) {
    if (child && !child.killed) {
      try {
        child.kill('SIGTERM');
      } catch {
        // ignore shutdown race
      }
    }
  }
  setTimeout(() => process.exit(code), 300);
}

for (const child of procs) {
  child.on('exit', (code) => {
    if (!exiting && code && code !== 0) {
      shutdown(code);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
