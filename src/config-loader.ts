import fs from 'fs';
import path from 'path';
import { SitemapConfig } from './types';

export class ConfigLoader {
  private cwd: string;

  constructor(cwd: string = process.cwd()) {
    this.cwd = cwd;
  }

  /**
   * Load configuration from sitemap.config.js
   */
  async loadConfig(configPath?: string): Promise<SitemapConfig> {
    const configFilePath = configPath || this.findConfigFile();

    if (!configFilePath) {
      throw new Error(
        'No sitemap.config.js found. Please create one in your project root.'
      );
    }

    try {
      // Clear require cache to allow reloading
      delete require.cache[require.resolve(configFilePath)];

      const config = require(configFilePath);

      // Handle both default export and module.exports
      const sitemapConfig = config.default || config;

      return this.validateConfig(sitemapConfig);
    } catch (error) {
      throw new Error(`Failed to load config from ${configFilePath}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Find the config file in the project
   */
  private findConfigFile(): string | null {
    const possiblePaths = [
      'sitemap.config.js',
      'sitemap.config.ts',
      'sitemap.config.mjs',
      'sitemap.config.cjs',
    ];

    for (const configPath of possiblePaths) {
      const fullPath = path.join(this.cwd, configPath);
      if (fs.existsSync(fullPath)) {
        return fullPath;
      }
    }

    return null;
  }

  /**
   * Validate and normalize the configuration
   */
  private validateConfig(config: any): SitemapConfig {
    if (!config || typeof config !== 'object') {
      throw new Error('Config must be an object');
    }

    if (!config.siteUrl || typeof config.siteUrl !== 'string') {
      throw new Error('siteUrl is required and must be a string');
    }

    // Validate siteUrl format
    try {
      new URL(config.siteUrl);
    } catch {
      throw new Error('siteUrl must be a valid URL');
    }

    const validatedConfig: SitemapConfig = {
      siteUrl: config.siteUrl,
      changefreq: config.changefreq || 'daily',
      priority: config.priority !== undefined ? config.priority : 0.7,
      dynamicPaths: config.dynamicPaths,
      transformUrl: config.transformUrl,
      additionalUrls: config.additionalUrls || [],
      exclude: config.exclude || [],
      includeRoot: config.includeRoot !== undefined ? config.includeRoot : true,
      robotsTxt: config.robotsTxt,
      sitemaps: config.sitemaps,
    };

    // Validate priority
    if (validatedConfig.priority! < 0 || validatedConfig.priority! > 1) {
      throw new Error('priority must be between 0.0 and 1.0');
    }

    return validatedConfig;
  }
}
