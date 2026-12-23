// Audit akhir · Lab Developer: the course's demo screens are reached from one place only.
//   - every page on the Lab Developer list is a real screen in src/app
//   - the user's menus (Profil ☰, Pengaturan, Keamanan & Sesi) don't open demo screens directly;
//     Pengaturan has the single way in, '/lab'
//   - "Kembali" on a demo screen opened by a link returns to the lab, not to Pengaturan

import { labPages } from '@/models/lab';

// Node's fs and path, loaded through Jest: the app's TypeScript setup has no Node types
const { existsSync, readFileSync } = jest.requireActual<{
  existsSync(path: string): boolean;
  readFileSync(path: string, encoding: 'utf8'): string;
}>('fs');
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
declare const __dirname: string; // set by Jest for every test file

const appDir = join(__dirname, '..', 'app');
const source = (file: string) => readFileSync(join(appDir, file), 'utf8');
const demoRoutes = labPages.map((page) => page.route);

describe('Lab Developer list', () => {
  test('every page is a screen in src/app, listed once, with its weeks', () => {
    for (const page of labPages) {
      expect(existsSync(join(appDir, `${page.route.slice(1)}.tsx`))).toBe(true);
      expect(page.weeks).toMatch(/^Week \d+/);
    }
    expect(new Set(demoRoutes).size).toBe(labPages.length);
    expect(demoRoutes).toEqual(['/api-lab', '/sensors', '/location', '/push', '/app-state', '/performance', '/release']);
  });
});

describe('user menus stay clean', () => {
  test.each(['(tabs)/profile.tsx', 'settings.tsx', 'account.tsx'])('%s opens no demo screen directly', (file) => {
    const code = source(file);
    for (const route of demoRoutes) expect(code).not.toContain(`'${route}'`);
  });

  test('Pengaturan is the way into the lab', () => {
    expect(source('settings.tsx')).toContain("router.push('/lab')");
  });

  test.each(demoRoutes)('%s goes back to the lab when there is no previous screen', (route) => {
    expect(source(`${route.slice(1)}.tsx`)).toContain("router.replace('/lab')");
  });
});
