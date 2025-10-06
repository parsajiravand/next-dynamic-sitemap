import { SitemapGenerator } from './generator';
import { RouteDetector } from './route-detector';
import { ConfigLoader } from './config-loader';
import type {
  SitemapConfig,
  SitemapUrl,
  GenerateSitemapOptions,
  SitemapGenerationResult,
  ChangeFrequency,
} from './types';

// Re-export classes and types
export { SitemapGenerator } from './generator';
export { RouteDetector } from './route-detector';
export { ConfigLoader } from './config-loader';
export type {
  SitemapConfig,
  SitemapUrl,
  GenerateSitemapOptions,
  SitemapGenerationResult,
  ChangeFrequency,
} from './types';

/**
 * Generate sitemap and robots.txt files
 * @param options Configuration options
 */
export async function generateSitemap(options: GenerateSitemapOptions = {}) {
  const generator = new SitemapGenerator();
  return generator.generate(options);
}

/**
 * Default export for convenience
 */
export default {
  generateSitemap,
  SitemapGenerator,
  RouteDetector,
  ConfigLoader,
};
