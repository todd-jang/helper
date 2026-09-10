import { NextResponse } from 'next/server';
import { spawn } from 'node:child_process';
import { writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

export const runtime = 'nodejs';
export const maxDuration = 60;

async function runPoseService(imagePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const venvPython = '/opt/anaconda3/envs/venv/bin/python';
    const script = join(process.cwd(), 'scripts', 'pose_service.py');
    const child = spawn(venvPython, [script, '--image', imagePath], {
      env: { ...process.env, KMP_DUPLICATE_LIB_OK: 'TRUE' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), 90_000);

    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(new Error(`pose service spawn failed: ${err.message}`));
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error(`pose service exited ${code}: ${stderr.slice(0, 400)}`));
      else resolve(stdout);
    });
  });
}

function decodeImage(imageB64: string): { data: Buffer; mimeHint: string } {
  const [head, payload = head] = imageB64.split(',');
  const mime = /^data:([\w/+-]+);base64$/.exec(head)?.[1] ?? 'image/png';
  const data = Buffer.from(payload, 'base64');
  if (data.length === 0 || data.length > 15 * 1024 * 1024) {
    throw new Error('image must be between 1 byte and 15MB');
  }
  return { data, mimeHint: mime };
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { image?: string };
    if (!body.image || typeof body.image !== 'string') {
      return NextResponse.json({ error: 'missing image field' }, { status: 400 });
    }

    const { data, mimeHint } = decodeImage(body.image);
    const tmpPath = join(tmpdir(), `yoga-${randomUUID()}.${mimeHint.split('/')[1] ?? 'png'}`);
    await writeFile(tmpPath, data);

    try {
      const stdout = await runPoseService(tmpPath);
      const parsed = JSON.parse(stdout);
      return NextResponse.json(parsed);
    } finally {
      await rm(tmpPath, { force: true });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}