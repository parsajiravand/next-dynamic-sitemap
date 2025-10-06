import fs from 'fs';
import path from 'path';
import { DetectedRoute } from './types';

export class RouteDetector {
  private cwd: string;

  constructor(cwd: string = process.cwd()) {
    this.cwd = cwd;
  }

  /**
   * Detect all routes from both pages and app directories
   */
  async detectRoutes(): Promise<DetectedRoute[]> {
    const routes: DetectedRoute[] = [];

    // Check for pages directory (Next.js 12 and below)
    const pagesDir = path.join(this.cwd, 'pages');
    if (fs.existsSync(pagesDir)) {
      const pagesRoutes = await this.detectPagesRoutes(pagesDir);
      routes.push(...pagesRoutes);
    }

    // Check for app directory (Next.js 13+)
    const appDir = path.join(this.cwd, 'app');
    if (fs.existsSync(appDir)) {
      const appRoutes = await this.detectAppRoutes(appDir);
      routes.push(...appRoutes);
    }

    // Check for src/pages or src/app
    const srcPagesDir = path.join(this.cwd, 'src', 'pages');
    if (fs.existsSync(srcPagesDir)) {
      const srcPagesRoutes = await this.detectPagesRoutes(srcPagesDir);
      routes.push(...srcPagesRoutes);
    }

    const srcAppDir = path.join(this.cwd, 'src', 'app');
    if (fs.existsSync(srcAppDir)) {
      const srcAppRoutes = await this.detectAppRoutes(srcAppDir);
      routes.push(...srcAppRoutes);
    }

    return routes;
  }

  /**
   * Detect routes from pages directory
   */
  private async detectPagesRoutes(pagesDir: string): Promise<DetectedRoute[]> {
    const routes: DetectedRoute[] = [];

    const files = this.getAllFiles(pagesDir);

    for (const file of files) {
      const relativePath = path.relative(pagesDir, file);

      // Skip API routes, dynamic imports, and special Next.js files
      if (
        relativePath.startsWith('api/') ||
        relativePath.includes('/_') ||
        !this.isValidPageFile(relativePath)
      ) {
        continue;
      }

      const route = this.fileToRoute(relativePath);
      if (route) {
        routes.push({
          path: route,
          isDynamic: route.includes('[') && route.includes(']'),
          filePath: file,
        });
      }
    }

    return routes;
  }

  /**
   * Detect routes from app directory
   */
  private async detectAppRoutes(appDir: string): Promise<DetectedRoute[]> {
    const routes: DetectedRoute[] = [];

    const files = this.getAllFiles(appDir);

    for (const file of files) {
      const relativePath = path.relative(appDir, file);

      // Only process page.tsx/page.js files
      if (!relativePath.endsWith('page.tsx') && !relativePath.endsWith('page.js')) {
        continue;
      }

      // Skip API routes
      if (relativePath.includes('/api/')) {
        continue;
      }

      const route = this.appFileToRoute(relativePath);
      if (route) {
        routes.push({
          path: route,
          isDynamic: route.includes('[') && route.includes(']'),
          filePath: file,
        });
      }
    }

    return routes;
  }

  /**
   * Convert pages file path to route
   */
  private fileToRoute(filePath: string): string | null {
    // Remove file extension
    let route = filePath.replace(/\.(tsx|ts|jsx|js)$/, '');

    // Handle index files
    if (route === 'index') {
      return '/';
    }

    if (route.endsWith('/index')) {
      route = route.slice(0, -6); // Remove '/index'
    }

    // Convert to route format
    route = '/' + route;

    return route;
  }

  /**
   * Convert app directory file path to route
   */
  private appFileToRoute(filePath: string): string | null {
    // Remove 'page.tsx' or 'page.js'
    let route = filePath.replace(/\/?page\.(tsx|ts|jsx|js)$/, '');

    // If empty, it's the root
    if (!route) {
      return '/';
    }

    // Convert to route format
    route = '/' + route;

    return route;
  }

  /**
   * Check if file is a valid page file
   */
  private isValidPageFile(filePath: string): boolean {
    const validExtensions = ['.tsx', '.ts', '.jsx', '.js'];
    return validExtensions.some(ext => filePath.endsWith(ext));
  }

  /**
   * Get all files recursively
   */
  private getAllFiles(dirPath: string): string[] {
    const files: string[] = [];

    function traverse(currentPath: string) {
      const items = fs.readdirSync(currentPath);

      for (const item of items) {
        const fullPath = path.join(currentPath, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          traverse(fullPath);
        } else if (stat.isFile()) {
          files.push(fullPath);
        }
      }
    }

    traverse(dirPath);
    return files;
  }
}
