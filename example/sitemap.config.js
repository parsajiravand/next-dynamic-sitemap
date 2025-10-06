/** @type {import('next-dynamic-sitemap').SitemapConfig} */
module.exports = {
  siteUrl: 'https://example.com',
  changefreq: 'daily',
  priority: 0.7,

  // Simulate fetching dynamic blog posts
  dynamicPaths: async () => {
    // In a real app, this would fetch from your CMS/API
    const mockPosts = [
      { slug: 'hello-world' },
      { slug: 'nextjs-dynamic-sitemaps' },
      { slug: 'seo-best-practices' },
    ];

    return mockPosts.map(post => `/blog/${post.slug}`);
  },

  // Exclude admin and API routes
  exclude: ['/admin/**', '/api/**'],

  // Add some additional URLs
  additionalUrls: [
    {
      loc: '/contact',
      changefreq: 'monthly',
      priority: 0.8,
    },
  ],
};
