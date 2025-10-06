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

The `sitemap.config.js` file configures the sitemap generation:

- **siteUrl**: Base URL of the site
- **dynamicPaths**: Function that returns dynamic routes (simulated with mock data)
- **exclude**: Patterns to exclude from the sitemap
- **additionalUrls**: Extra URLs to include

## Generated Sitemap

After running `npm run build`, the following sitemap will be generated:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <changefreq>daily</changefreq>
    <priority>0.7</priority>
  </url>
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
  <url>
    <loc>https://example.com/contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
```

## API Route

The `/api/rebuild-sitemap` endpoint allows you to regenerate the sitemap programmatically:

```bash
curl -X POST http://localhost:3000/api/rebuild-sitemap
```

This is useful for rebuilding the sitemap after content updates from a CMS.
