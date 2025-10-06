# Examples

This directory contains examples showing different ways to use `next-dynamic-sitemap`.

## Available Examples

### `simple/`
Basic single sitemap with static pages and dynamic blog posts.

**Features:**
- Minimal configuration
- Static page detection
- Dynamic routes with `getStaticPaths`
- Basic exclusion patterns

### `multiple-sitemaps/` (placeholder)
Advanced example with multiple organized sitemaps.

**Features:**
- Multiple sitemap files (pages.xml, blog.xml, tags.xml)
- Sitemap index file
- Route filtering per sitemap
- Dynamic content per sitemap
- Per-sitemap configuration

### `complete-backup/`
Comprehensive example with all features.

**Features:**
- Everything from multiple-sitemaps
- API route for rebuilding
- Complex configuration
- Production-ready setup

## Package Reference

All examples reference the main `next-dynamic-sitemap` package using:

```json
{
  "dependencies": {
    "next-dynamic-sitemap": "file:../.."
  }
}
```

This means they use the built package from the parent directory instead of having their own `node_modules`. This approach:

- Saves disk space (no duplicate dependencies)
- Ensures examples always use the latest built version
- Makes examples lighter and faster to set up

## Running Examples

Each example can be run independently:

```bash
cd examples/simple
npm install
npm run build
```

This will generate the sitemap files in the `public/` directory.

## Configuration Comparison

### Simple Example
```js
module.exports = {
  siteUrl: 'https://example.com',
  changefreq: 'weekly',
  priority: 0.7,
  exclude: ['/admin/**', '/api/**'],
};
```

### Multiple Sitemaps Example (from complete-backup)
```js
module.exports = {
  siteUrl: 'https://example.com',
  sitemaps: [
    {
      id: 'pages',
      changefreq: 'weekly',
      includeRoutes: ['/', '/about'],
    },
    {
      id: 'blog',
      changefreq: 'daily',
      includeRoutes: ['/blog/**'],
      dynamicPaths: async () => { /* fetch blog posts */ },
    },
  ],
};
```

## Generated Files

### Single Sitemap
- `public/sitemap.xml` - All URLs in one file

### Multiple Sitemaps
- `public/sitemap.xml` - Index file pointing to individual sitemaps
- `public/pages.xml` - Static pages only
- `public/blog.xml` - Blog posts only
- `public/tags.xml` - Tag pages only
