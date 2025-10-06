import fs from 'fs';
import path from 'path';
import { RouteDetector } from './route-detector';
import { ConfigLoader } from './config-loader';
import {
  SitemapConfig,
  SitemapUrl,
  GenerateSitemapOptions,
  SitemapGenerationResult,
  ChangeFrequency,
} from './types';

export class SitemapGenerator {
  private routeDetector: RouteDetector;
  private configLoader: ConfigLoader;
  private cwd: string;

  constructor(cwd: string = process.cwd()) {
    this.cwd = cwd;
    this.routeDetector = new RouteDetector(cwd);
    this.configLoader = new ConfigLoader(cwd);
  }

  /**
   * Generate sitemap and robots.txt files
   */
  async generate(options: GenerateSitemapOptions = {}): Promise<SitemapGenerationResult> {
    const startTime = Date.now();

    const config = await this.configLoader.loadConfig(options.configPath);
    const outputDir = options.outputDir || 'public';
    const outputPath = path.join(this.cwd, outputDir);

    // Ensure output directory exists
    if (!fs.existsSync(outputPath)) {
      fs.mkdirSync(outputPath, { recursive: true });
    }

    // Detect routes
    const routes = await this.routeDetector.detectRoutes();

    // Get dynamic paths
    const dynamicPaths = config.dynamicPaths
      ? await this.resolveDynamicPaths(config.dynamicPaths)
      : [];

    // Combine all URLs
    const allUrls = await this.buildUrlList(routes, dynamicPaths, config);

    // Generate sitemap XML
    const sitemapXml = this.generateSitemapXml(allUrls);
    const sitemapPath = path.join(outputPath, 'sitemap.xml');
    fs.writeFileSync(sitemapPath, sitemapXml, 'utf-8');

    // Generate robots.txt
    let robotsTxtPath: string | undefined;
    if (options.generateRobotsTxt !== false) {
      const robotsTxt = this.generateRobotsTxt(config, outputDir);
      robotsTxtPath = path.join(outputPath, 'robots.txt');
      fs.writeFileSync(robotsTxtPath, robotsTxt, 'utf-8');
    }

    const generationTime = Date.now() - startTime;

    return {
      sitemapPath,
      robotsTxtPath,
      urlCount: allUrls.length,
      generationTime,
    };
  }

  /**
   * Build the complete list of URLs for the sitemap
   */
  private async buildUrlList(
    routes: any[],
    dynamicPaths: string[],
    config: SitemapConfig
  ): Promise<SitemapUrl[]> {
    const urls: SitemapUrl[] = [];

    // Add root URL if configured
    if (config.includeRoot !== false) {
      urls.push({
        loc: '/',
        changefreq: config.changefreq,
        priority: 1.0, // Root typically gets highest priority
      });
    }

    // Add static routes
    for (const route of routes) {
      if (this.shouldExcludeRoute(route.path, config.exclude)) {
        continue;
      }

      urls.push({
        loc: route.path,
        changefreq: config.changefreq,
        priority: route.path === '/' ? 1.0 : config.priority,
      });
    }

    // Add dynamic paths
    for (const dynamicPath of dynamicPaths) {
      if (this.shouldExcludeRoute(dynamicPath, config.exclude)) {
        continue;
      }

      urls.push({
        loc: dynamicPath,
        changefreq: config.changefreq,
        priority: config.priority,
      });
    }

    // Add additional URLs
    if (config.additionalUrls) {
      urls.push(...config.additionalUrls);
    }

    // Apply transform function if provided
    let transformedUrls = urls;
    if (config.transformUrl) {
      transformedUrls = urls
        .map(config.transformUrl)
        .filter((url): url is SitemapUrl => url !== null);
    }

    // Ensure all URLs have full URLs
    return transformedUrls.map(url => ({
      ...url,
      loc: this.ensureFullUrl(url.loc, config.siteUrl),
    }));
  }

  /**
   * Resolve dynamic paths from config
   */
  private async resolveDynamicPaths(
    dynamicPathsFn: (() => Promise<string[]> | string[])
  ): Promise<string[]> {
    try {
      const result = await dynamicPathsFn();
      return Array.isArray(result) ? result : [];
    } catch (error) {
      console.warn('Failed to resolve dynamic paths:', error);
      return [];
    }
  }

  /**
   * Check if a route should be excluded
   */
  private shouldExcludeRoute(routePath: string, excludePatterns: string[] = []): boolean {
    return excludePatterns.some(pattern => {
      // Support glob patterns and exact matches
      if (pattern.includes('*')) {
        // Simple glob matching for * wildcards
        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
        return regex.test(routePath);
      }
      return routePath === pattern;
    });
  }

  /**
   * Ensure URL is a full URL
   */
  private ensureFullUrl(url: string, siteUrl: string): string {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // Remove leading slash if present and add it back with siteUrl
    const cleanPath = url.startsWith('/') ? url : '/' + url;
    return siteUrl + cleanPath;
  }

  /**
   * Generate sitemap XML content
   */
  private generateSitemapXml(urls: SitemapUrl[]): string {
    const urlEntries = urls.map(url => {
      const lastmod = url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : '';
      const changefreq = url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : '';
      const priority = url.priority !== undefined ? `<priority>${url.priority}</priority>` : '';

      return `  <url>
    <loc>${this.escapeXml(url.loc)}</loc>${lastmod}${changefreq}${priority}
  </url>`;
    }).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
  }

  /**
   * Generate robots.txt content
   */
  private generateRobotsTxt(config: SitemapConfig, outputDir: string): string {
    if (config.robotsTxt) {
      return config.robotsTxt;
    }

    const sitemapUrl = `${config.siteUrl}/${outputDir === 'public' ? '' : outputDir + '/'}sitemap.xml`;

    return `User-agent: *
Allow: /

Sitemap: ${sitemapUrl}`;
  }

  /**
   * Escape XML special characters
   */
  private escapeXml(unsafe: string): string {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&#39;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  }
}
