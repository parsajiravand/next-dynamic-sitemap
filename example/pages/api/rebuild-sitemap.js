import { generateSitemap } from 'next-dynamic-sitemap';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await generateSitemap();
    res.status(200).json({
      success: true,
      sitemapPath: result.sitemapPath,
      robotsTxtPath: result.robotsTxtPath,
      urlCount: result.urlCount,
      generationTime: result.generationTime,
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);
    res.status(500).json({ error: error.message });
  }
}
