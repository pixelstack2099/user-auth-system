import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');
const viteBin = path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js');

const colors = {
  reset: '\x1b[0m',
  backend: '\x1b[36m',
  frontend: '\x1b[35m',
  info: '\x1b[32m',
  warn: '\x1b[33m',
};

const children = [];
let shuttingDown = false;

const isPortInUse = (port, host = '127.0.0.1') =>
  new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.setTimeout(400);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });

const prefixStream = (stream, label, color) => {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim().length > 0) {
        process.stdout.write(`${color}[${label}]${colors.reset} ${line}\n`);
      }
    }
  });
  stream.on('end', () => {
    if (buffer.trim().length > 0) {
      process.stdout.write(`${color}[${label}]${colors.reset} ${buffer}\n`);
    }
  });
};

const killChildTree = (child) => {
  if (!child || child.killed || child.exitCode !== null) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
      stdio: 'ignore',
      windowsHide: true,
    });
  } else {
    child.kill('SIGTERM');
  }
};

const shutdown = (exitCode = 0) => {
  if (shuttingDown) return;
  shuttingDown = true;
  process.stdout.write(`\n${colors.info}[dev]${colors.reset} Stopping backend and frontend...\n`);
  for (const child of children) killChildTree(child);
  setTimeout(() => process.exit(exitCode), 300);
};

const startProcess = (name, args, cwd, color) => {
  const child = spawn(process.execPath, args, {
    cwd,
    env: { ...process.env, FORCE_COLOR: '1' },
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  children.push(child);
  prefixStream(child.stdout, name, color);
  prefixStream(child.stderr, name, color);

  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0 && code !== null) {
      process.stdout.write(
        `${colors.warn}[dev]${colors.reset} ${name} exited with code ${code}\n`
      );
      shutdown(code);
    }
  });
};

const main = async () => {
  const backendPort = Number(process.env.PORT) || 5003;
  process.stdout.write(
    `${colors.info}[dev]${colors.reset} Starting AuthVault (backend + frontend)...\n`
  );

  if (await isPortInUse(backendPort)) {
    process.stdout.write(
      `${colors.warn}[backend]${colors.reset} Port ${backendPort} is already in use — reusing running server.\n`
    );
  } else {
    startProcess('backend', ['--watch', 'src/server.js'], backendDir, colors.backend);
    for (let i = 0; i < 25; i += 1) {
      if (await isPortInUse(backendPort)) break;
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  startProcess('frontend', [viteBin], frontendDir, colors.frontend);
};

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

main().catch((err) => {
  console.error('[dev] Failed to start:', err);
  shutdown(1);
});
