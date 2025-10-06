# Next Dynamic Sitemap Example

This is a simple Next.js example project demonstrating how to use `next-dynamic-sitemap`.

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Build the project (this will generate the sitemap):
```bash
npm run build
```

3. Check the generated files:
```bash
ls -la public/
```

You should see:
- `sitemap.xml` - The generated sitemap
- `robots.txt` - The generated robots.txt

## Project Structure

```
example/
├── pages/
│   ├── index.js          # Homepage
│   ├── about.js          # About page
│   ├── blog/
│   │   └── [slug].js     # Dynamic blog post page
│   └── api/
│       └── rebuild-sitemap.js  # API route for rebuilding sitemap
├── sitemap.config.js     # Sitemap configuration
└── package.json
```

## Configuration

The `sitemap.config.js` file demonstrates multiple sitemap configuration:

- **sitemaps**: Array of sitemap definitions, each with:
  - **id**: Unique identifier (becomes filename)
  - **includeRoutes**: Route patterns to include in this sitemap
  - **dynamicPaths**: Function for dynamic content
  - **additionalUrls**: Static URLs to include
  - **exclude**: Patterns to exclude
  - **changefreq/priority**: SEO settings

This creates separate sitemaps for pages, blog posts, and tags.

## Generated Sitemaps

After running `npm run build`, multiple sitemap files will be generated:

### sitemap.xml (Index File)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://example.com/pages.xml</loc>
    <lastmod>2025-01-06T10:30:00.000Z</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/blog.xml</loc>
    <lastmod>2025-01-06T10:30:00.000Z</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/tags.xml</loc>
    <lastmod>2025-01-06T10:30:00.000Z</lastmod>
  </sitemap>
</sitemapindex>
```

### pages.xml
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
```

### blog.xml
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/blog/hello-world</loc>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://example.com/blog/nextjs-dynamic-sitemaps</loc>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://example.com/blog/seo-best-practices</loc>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
```

### tags.xml
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/tags</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://example.com/tags/javascript</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://example.com/tags/react</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://example.com/tags/nextjs</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>https://example.com/tags/seo</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
</urlset>
```

## API Route

The `/api/rebuild-sitemap` endpoint allows you to regenerate the sitemap programmatically:

```bash
curl -X POST http://localhost:3000/api/rebuild-sitemap
```

This is useful for rebuilding the sitemap after content updates from a CMS.

## Note

This example references the main `next-dynamic-sitemap` package using `"file:../.."`, so it uses the built package from the parent directory.
