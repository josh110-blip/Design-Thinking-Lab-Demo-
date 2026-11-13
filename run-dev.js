const { spawn } = require('child_process');
const path = require('path');

console.log('\x1b[36m%s\x1b[0m', '================================================');
console.log('\x1b[36m%s\x1b[0m', '   🚀 Starting CareerPath AI (Full Stack)       ');
console.log('\x1b[36m%s\x1b[0m', '================================================\n');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// Start Server
const serverProcess = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'server'),
  stdio: 'inherit',
  shell: true,
});

// Start Client
const clientProcess = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'client'),
  stdio: 'inherit',
  shell: true,
});

const cleanup = () => {
  console.log('\n\x1b[33m%s\x1b[0m', 'Shutting down CareerPath AI services...');
  try {
    if (isWindows) {
      if (serverProcess.pid) spawn('taskkill', ['/pid', serverProcess.pid.toString(), '/f', '/t']);
      if (clientProcess.pid) spawn('taskkill', ['/pid', clientProcess.pid.toString(), '/f', '/t']);
    } else {
      serverProcess.kill('SIGTERM');
      clientProcess.kill('SIGTERM');
    }
  } catch (e) {
    // ignore
  }
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
