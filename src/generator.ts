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
  SitemapDefinition,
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

    // Detect routes once for all sitemaps
    const allRoutes = await this.routeDetector.detectRoutes();

    let sitemapPaths: string[] = [];
    let sitemapIndexPath: string | undefined;
    let totalUrlCount = 0;
    let sitemaps: Array<{ id: string; path: string; urlCount: number }> = [];

    // Check if multiple sitemaps are defined
    if (config.sitemaps && config.sitemaps.length > 0) {
      // Generate multiple sitemaps
      const sitemapEntries: Array<{ loc: string; lastmod?: string }> = [];

      for (const sitemapDef of config.sitemaps) {
        const sitemapResult = await this.generateSingleSitemap(
          sitemapDef,
          config,
          allRoutes,
          outputPath
        );

        sitemapPaths.push(sitemapResult.path);
        totalUrlCount += sitemapResult.urlCount;
        sitemaps.push({
          id: sitemapDef.id,
          path: sitemapResult.path,
          urlCount: sitemapResult.urlCount,
        });

        // Add to sitemap index
        sitemapEntries.push({
          loc: `${config.siteUrl}/${outputDir === 'public' ? '' : outputDir + '/'}${sitemapDef.id}.xml`,
          lastmod: new Date().toISOString(),
        });
      }

      // Generate sitemap index
      const sitemapIndexXml = this.generateSitemapIndexXml(sitemapEntries);
      sitemapIndexPath = path.join(outputPath, 'sitemap.xml');
      fs.writeFileSync(sitemapIndexPath, sitemapIndexXml, 'utf-8');
    } else {
      // Generate single sitemap (backward compatibility)
      const sitemapResult = await this.generateSingleSitemap(
        this.convertToSitemapDefinition(config),
        config,
        allRoutes,
        outputPath
      );

      sitemapPaths = [sitemapResult.path];
      totalUrlCount = sitemapResult.urlCount;
      sitemaps = [{
        id: 'main',
        path: sitemapResult.path,
        urlCount: sitemapResult.urlCount,
      }];
    }

    // Generate robots.txt
    let robotsTxtPath: string | undefined;
    if (options.generateRobotsTxt !== false) {
      const robotsTxt = this.generateRobotsTxt(config, outputDir);
      robotsTxtPath = path.join(outputPath, 'robots.txt');
      fs.writeFileSync(robotsTxtPath, robotsTxt, 'utf-8');
    }

    const generationTime = Date.now() - startTime;

    return {
      sitemapPaths,
      sitemapIndexPath,
      robotsTxtPath,
      totalUrlCount,
      generationTime,
      sitemaps,
    };
  }

  /**
   * Generate a single sitemap file
   */
  private async generateSingleSitemap(
    sitemapDef: SitemapDefinition,
    config: SitemapConfig,
    allRoutes: any[],
    outputPath: string
  ): Promise<{ path: string; urlCount: number }> {
    // Filter routes for this sitemap
    const routes = this.filterRoutesForSitemap(allRoutes, sitemapDef.includeRoutes);

    // Get dynamic paths for this sitemap
    const dynamicPaths = sitemapDef.dynamicPaths
      ? await this.resolveDynamicPaths(sitemapDef.dynamicPaths)
      : config.dynamicPaths
      ? await this.resolveDynamicPaths(config.dynamicPaths)
      : [];

    // Combine all URLs for this sitemap
    const allUrls = await this.buildUrlList(routes, dynamicPaths, config, sitemapDef);

    // Generate sitemap XML
    const sitemapXml = this.generateSitemapXml(allUrls);
    const sitemapPath = path.join(outputPath, `${sitemapDef.id}.xml`);
    fs.writeFileSync(sitemapPath, sitemapXml, 'utf-8');

    return {
      path: sitemapPath,
      urlCount: allUrls.length,
    };
  }

  /**
   * Convert single sitemap config to SitemapDefinition for backward compatibility
   */
  private convertToSitemapDefinition(config: SitemapConfig): SitemapDefinition {
    return {
      id: 'sitemap',
      changefreq: config.changefreq,
      priority: config.priority,
      dynamicPaths: config.dynamicPaths,
      transformUrl: config.transformUrl,
      additionalUrls: config.additionalUrls,
      exclude: config.exclude,
      includeRoot: config.includeRoot,
    };
  }

  /**
   * Filter routes based on includeRoutes patterns
   */
  private filterRoutesForSitemap(routes: any[], includeRoutes?: string[]): any[] {
    if (!includeRoutes || includeRoutes.length === 0) {
      return routes;
    }

    const filtered = routes.filter(route => {
      return includeRoutes.some(pattern => {
        // Support glob patterns and exact matches
        if (pattern.includes('*')) {
          // Simple glob matching for * wildcards
          const regex = new RegExp(pattern.replace(/\*/g, '.*'));
          return regex.test(route.path);
        }
        return route.path === pattern;
      });
    });

    return filtered;
  }

  /**
   * Build the complete list of URLs for the sitemap
   */
  private async buildUrlList(
    routes: any[],
    dynamicPaths: string[],
    config: SitemapConfig,
    sitemapDef?: SitemapDefinition
  ): Promise<SitemapUrl[]> {
    const urls: SitemapUrl[] = [];

    // Use sitemap-specific settings, fall back to global config
    const changefreq = sitemapDef?.changefreq || config.changefreq;
    const priority = sitemapDef?.priority || config.priority;
    const exclude = sitemapDef?.exclude || config.exclude;
    const includeRoot = sitemapDef?.includeRoot !== undefined ? sitemapDef.includeRoot : config.includeRoot;
    const additionalUrls = sitemapDef?.additionalUrls || config.additionalUrls;

    // Add root URL if configured and if no includeRoutes filter or if root matches includeRoutes
    const shouldIncludeRoot = includeRoot !== false && (
      !sitemapDef?.includeRoutes ||
      sitemapDef.includeRoutes.some(pattern => pattern === '/' || pattern === '/**')
    );

    if (shouldIncludeRoot) {
      urls.push({
        loc: '/',
        changefreq,
        priority: 1.0, // Root typically gets highest priority
      });
    }

    // Add static routes
    for (const route of routes) {
      if (this.shouldExcludeRoute(route.path, exclude)) {
        continue;
      }

      // Skip root if it was already added above
      if (route.path === '/' && shouldIncludeRoot) {
        continue;
      }

      urls.push({
        loc: route.path,
        changefreq,
        priority: route.path === '/' ? 1.0 : priority,
      });
    }

    // Add dynamic paths
    for (const dynamicPath of dynamicPaths) {
      if (this.shouldExcludeRoute(dynamicPath, exclude)) {
        continue;
      }

      urls.push({
        loc: dynamicPath,
        changefreq,
        priority,
      });
    }

    // Add additional URLs
    if (additionalUrls) {
      urls.push(...additionalUrls);
    }

    // Apply transform function if provided (sitemap-specific or global)
    let transformedUrls = urls;
    const transformUrl = sitemapDef?.transformUrl || config.transformUrl;
    if (transformUrl) {
      transformedUrls = urls
        .map(transformUrl)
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
   * Generate sitemap index XML content
   */
  private generateSitemapIndexXml(sitemaps: Array<{ loc: string; lastmod?: string }>): string {
    const sitemapEntries = sitemaps.map(sitemap => `
  <sitemap>
    <loc>${this.escapeXml(sitemap.loc)}</loc>${sitemap.lastmod ? `
    <lastmod>${sitemap.lastmod}</lastmod>` : ''}
  </sitemap>`).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</sitemapindex>`;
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
