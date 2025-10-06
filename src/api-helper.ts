/**
 * Helper for Next.js API routes
 *
 * Example usage in /pages/api/rebuild-sitemap.js:
 *
 * ```js
 * import { generateSitemap } from 'next-dynamic-sitemap';
 *
 * export default async function handler(req, res) {
 *   if (req.method !== 'POST') {
 *     return res.status(405).json({ error: 'Method not allowed' });
 *   }
 *
 *   try {
 *     const result = await generateSitemap();
 *     res.status(200).json({
 *       success: true,
 *       sitemapPaths: result.sitemapPaths,
 *       sitemapIndexPath: result.sitemapIndexPath,
 *       totalUrlCount: result.totalUrlCount,
 *       sitemaps: result.sitemaps
 *     });
 *   } catch (error) {
 *     res.status(500).json({ error: error.message });
 *   }
 * }
 * ```
 */

export { generateSitemap } from './index';
