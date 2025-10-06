# Simple Example

This is the simplest example showing basic usage of `next-dynamic-sitemap`.

## Features

- Basic sitemap configuration
- Static pages (`/`, `/about`, `/contact`)
- Dynamic blog posts (`/blog/[slug]`)
- Automatic route detection
- Excluded admin/API routes

## Configuration

The `sitemap.config.js` is minimal:

```js
module.exports = {
  siteUrl: 'https://example.com',
  changefreq: 'weekly',
  priority: 0.7,
  exclude: ['/admin/**', '/api/**'],
};
```

## Generated Sitemap

After building, you'll get:

- `public/sitemap.xml` - Contains all detected routes
- `public/robots.txt` - Points to the sitemap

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
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://example.com/contact</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://example.com/blog/hello-world</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>https://example.com/blog/getting-started</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
```

## Running

```bash
npm install
npm run build
```

**Note:** This example references the main `next-dynamic-sitemap` package using `"file:../.."`, so it uses the built package from the parent directory.
