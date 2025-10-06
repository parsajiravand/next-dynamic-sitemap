/** @type {import('next-dynamic-sitemap-generator').SitemapConfig} */
module.exports = {
  siteUrl: 'https://example.com',
  changefreq: 'daily',
  priority: 0.7,

  // Multiple sitemaps configuration
  sitemaps: [
    {
      id: 'pages',
      changefreq: 'weekly',
      priority: 0.8,
      // Include only pages routes
      includeRoutes: ['/', '/about'],
      exclude: ['/admin/**', '/api/**'],
    },
    {
      id: 'blog',
      changefreq: 'daily',
      priority: 0.7,
      // Include only blog routes
      includeRoutes: ['/blog/**'],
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
    },
    {
      id: 'tags',
      changefreq: 'weekly',
      priority: 0.6,
      // Simulate fetching tag pages
      dynamicPaths: async () => {
        const mockTags = ['javascript', 'react', 'nextjs', 'seo'];
        return mockTags.map(tag => `/tags/${tag}`);
      },
      additionalUrls: [
        {
          loc: '/tags',
          changefreq: 'monthly',
          priority: 0.8,
        },
      ],
    },
  ],

  // Fallback configuration for backward compatibility
  // This is ignored when sitemaps array is present
  exclude: ['/admin/**', '/api/**'],
};
