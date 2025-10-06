/** @type {import('next-dynamic-sitemap').SitemapConfig} */
module.exports = {
  siteUrl: 'https://example.com',
  changefreq: 'weekly',
  priority: 0.7,

  // Exclude admin and API routes
  exclude: ['/admin/**', '/api/**'],
};
