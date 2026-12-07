import { spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, writeFileSync, writeSync } from 'node:fs';
import type { Server } from 'node:http';
import { join } from 'node:path';
import { createDesignHandler } from '../../server/designAi';
import { createStudioServer } from '../../server/studioServer';

const gates = [
  ['install', ['install', '--frozen-lockfile']],
  ...['typecheck', 'lint', 'test', 'build', 'test:catalog', 'test:e2e', 'test:visual', 'test:perf', 'test:security']
    .map((name): [string, string[]] => [name, ['run', name]]),
] as const;
const output = process.argv[2];
if (output) mkdirSync(output, { recursive: true });
const browserGates = new Set(['test:e2e', 'test:visual', 'test:perf']);
const gateTimeoutMs = 12 * 60 * 1000;
let buildSucceeded = false;
let server: Server | undefined;
let baseUrl: string | undefined;

async function startBrowserServer(): Promise<string> {
  const configured = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:0');
  if (configured.protocol !== 'http:' || configured.hostname !== '127.0.0.1' || !configured.port) {
    throw new Error('check:all expects an HTTP loopback BASE_URL with an explicit port.');
  }
  const instance = createStudioServer(process.cwd(), createDesignHandler({ loadConfig: () => null }));
  await new Promise<void>((resolve, reject) => {
    const onError = (error: Error) => reject(error);
    instance.once('error', onError);
    instance.listen(Number(configured.port), configured.hostname, () => {
      instance.off('error', onError);
      resolve();
    });
  });
  server = instance;
  const address = instance.address();
  if (!address || typeof address === 'string') throw new Error('Production test server did not return a TCP address.');
  return `http://127.0.0.1:${address.port}/`;
}

async function runGate(args: readonly string[], log: string | undefined, env: NodeJS.ProcessEnv): Promise<number> {
  const fd = log ? openSync(log, 'w') : undefined;
  try {
    return await new Promise<number>((resolve) => {
      const onWindows = process.platform === 'win32';
      const child = spawn(process.execPath, args, {
        env,
        stdio: fd === undefined ? 'inherit' : ['ignore', fd, fd],
        detached: !onWindows,
        windowsHide: true,
      });
      const record = (message: string) => {
        if (fd !== undefined) writeSync(fd, `\n${message}\n`);
        else console.error(message);
      };
      let timedOut = false;
      const timeout = setTimeout(() => {
        timedOut = true;
        record(`Verification command exceeded ${gateTimeoutMs} ms.`);
        const pid = child.pid;
        if (!pid) return;
        if (onWindows) {
          const cleanup = spawn('taskkill.exe', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
          cleanup.on('error', () => child.kill());
          cleanup.on('exit', (code) => { if (code) child.kill(); });
        } else {
          try {
            process.kill(-pid, 'SIGKILL');
          } catch {
            child.kill();
          }
        }
      }, gateTimeoutMs);
      child.on('close', (code) => {
        clearTimeout(timeout);
        resolve(timedOut ? 1 : code ?? 1);
      });
      child.on('error', (error) => {
        clearTimeout(timeout);
        record(error.message);
        resolve(1);
      });
    });
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

async function verifyGate(name: string, args: readonly string[]) {
  const command = ['bun', ...args].join(' ');
  const started = new Date();
  console.log(`\n${command}`);
  const fileName = name.replace(':', '-');
  const log = `${fileName}.log`;
  const logPath = output ? join(output, log) : undefined;
  const result = (exitCode: number | null, reason?: string) => ({
    name, command, started: started.toISOString(), durationMs: Date.now() - started.getTime(), exitCode,
    log: logPath ? log : null, ...(reason ? { reason } : {}),
  });
  const env = { ...process.env };
  if (output) env.ROBOFORGE_TEST_ARTIFACTS = join(output, fileName);
  if (browserGates.has(name)) {
    try {
      if (!buildSucceeded) throw new Error('The current production build failed.');
      baseUrl ??= await startBrowserServer();
      env.BASE_URL = baseUrl;
      env.ROBOFORGE_EXTERNAL_SERVER = '1';
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Could not start the production test server.';
      if (logPath) writeFileSync(logPath, `Not run. ${reason}\n`);
      console.log(`Not run. ${reason}`);
      return result(null, reason);
    }
  }
  const exitCode = await runGate(args, logPath, env);
  if (name === 'build') buildSucceeded = exitCode === 0;
  if (logPath) console.log(`Exit ${exitCode} · ${log}`);
  return result(exitCode);
}

const evidence = [];
try {
  for (const [name, args] of gates) {
    evidence.push(await verifyGate(name, args));
    if (output) writeFileSync(join(output, 'gates.json'), JSON.stringify(evidence, null, 2) + '\n');
  }
} finally {
  server?.close();
  server?.closeAllConnections();
}
process.exitCode = evidence.some(({ exitCode }) => exitCode !== 0) ? 1 : 0;
