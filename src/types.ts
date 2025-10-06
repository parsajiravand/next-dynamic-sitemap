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

export interface SitemapDefinition {
  /** Unique identifier for this sitemap (used in filename) */
  id: string;

  /** Default change frequency for URLs in this sitemap */
  changefreq?: ChangeFrequency;

  /** Default priority for URLs in this sitemap (0.0 to 1.0) */
  priority?: number;

  /** Function to fetch dynamic paths asynchronously for this sitemap */
  dynamicPaths?: () => Promise<string[]> | string[];

  /** Custom transform function for URLs in this sitemap */
  transformUrl?: (url: SitemapUrl) => SitemapUrl | null;

  /** Additional static URLs to include in this sitemap */
  additionalUrls?: SitemapUrl[];

  /** Paths to exclude from this sitemap */
  exclude?: string[];

  /** Whether to include the root path '/' in this sitemap */
  includeRoot?: boolean;

  /** Routes to include from auto-detection (regex patterns or route paths) */
  includeRoutes?: string[];
}

export interface SitemapConfig {
  /** The base URL of your site (e.g., 'https://example.com') */
  siteUrl: string;

  /** Default change frequency for URLs (used when not specified in individual sitemaps) */
  changefreq?: ChangeFrequency;

  /** Default priority for URLs (used when not specified in individual sitemaps) */
  priority?: number;

  /** Function to fetch dynamic paths asynchronously (used when not specified in individual sitemaps) */
  dynamicPaths?: () => Promise<string[]> | string[];

  /** Custom transform function for URLs (used when not specified in individual sitemaps) */
  transformUrl?: (url: SitemapUrl) => SitemapUrl | null;

  /** Additional static URLs to include (used when not specified in individual sitemaps) */
  additionalUrls?: SitemapUrl[];

  /** Paths to exclude from sitemaps (used when not specified in individual sitemaps) */
  exclude?: string[];

  /** Whether to include the root path '/' (used when not specified in individual sitemaps) */
  includeRoot?: boolean;

  /** Custom robots.txt content */
  robotsTxt?: string;

  /** Multiple sitemap definitions (if provided, overrides single sitemap config) */
  sitemaps?: SitemapDefinition[];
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
  sitemapPaths: string[];
  sitemapIndexPath?: string;
  robotsTxtPath?: string;
  totalUrlCount: number;
  generationTime: number;
  sitemaps?: Array<{
    id: string;
    path: string;
    urlCount: number;
  }>;
}
