import fs from 'fs';
import path from 'path';
import { describe, expect, test } from '@jest/globals';

const exportRegex = /export const\s+([A-Za-z0-9_]+)\s*=\s*(async\s*)?\(([^)]*)\)/g;

const controllerPath = path.resolve(process.cwd(), 'controller', 'SensorReading.js');

describe('SensorReading.js contract', () => {
  test('file exists', () => {
    expect(fs.existsSync(controllerPath)).toBe(true);
  });

  test('exports at least one req/res-style handler', () => {
    const source = fs.readFileSync(controllerPath, 'utf8');
    const exportsFound = [...source.matchAll(exportRegex)];

    expect(exportsFound.length).toBeGreaterThan(0);

    const reqResHandlers = exportsFound.filter((m) => {
      const params = m[3]
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      return params.length >= 2;
    });

    expect(reqResHandlers.length).toBeGreaterThan(0);
  });
});
