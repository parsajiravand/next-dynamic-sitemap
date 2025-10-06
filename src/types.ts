export type ChangeFrequency =
  | 'always'
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'yearly'
  | 'never';

export interface SitemapUrl {
  loc: string;
  changefreq?: ChangeFrequency;
  priority?: number;
  lastmod?: string;
}

export interface SitemapConfig {
  /** The base URL of your site (e.g., 'https://example.com') */
  siteUrl: string;

  /** Default change frequency for URLs */
  changefreq?: ChangeFrequency;

  /** Default priority for URLs (0.0 to 1.0) */
  priority?: number;

  /** Function to fetch dynamic paths asynchronously */
  dynamicPaths?: () => Promise<string[]> | string[];

  /** Custom transform function for URLs */
  transformUrl?: (url: SitemapUrl) => SitemapUrl | null;

  /** Additional static URLs to include */
  additionalUrls?: SitemapUrl[];

  /** Paths to exclude from sitemap */
  exclude?: string[];

  /** Whether to include the root path '/' */
  includeRoot?: boolean;

  /** Custom robots.txt content */
  robotsTxt?: string;
}

export interface GenerateSitemapOptions {
  /** Path to the config file (default: 'sitemap.config.js') */
  configPath?: string;

  /** Output directory for sitemap files (default: 'public') */
  outputDir?: string;

  /** Whether to generate robots.txt */
  generateRobotsTxt?: boolean;
}

export interface DetectedRoute {
  path: string;
  isDynamic: boolean;
  filePath: string;
}

export interface SitemapGenerationResult {
  sitemapPath: string;
  robotsTxtPath?: string;
  urlCount: number;
  generationTime: number;
}
