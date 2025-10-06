#!/usr/bin/env node

import { generateSitemap } from './index';

const args = process.argv.slice(2);
const cwd = process.cwd();

interface CliOptions {
  config?: string;
  output?: string;
  'no-robots'?: boolean;
  help?: boolean;
  verbose?: boolean;
}

function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case '--config':
      case '-c':
        options.config = args[++i];
        break;
      case '--output':
      case '-o':
        options.output = args[++i];
        break;
      case '--no-robots':
        options['no-robots'] = true;
        break;
      case '--verbose':
      case '-v':
        options.verbose = true;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        if (arg.startsWith('--config=')) {
          options.config = arg.split('=')[1];
        } else if (arg.startsWith('--output=')) {
          options.output = arg.split('=')[1];
        }
        break;
    }
  }

  return options;
}

function printHelp() {
  console.log(`
next-dynamic-sitemap-generator

Generate sitemap.xml and robots.txt for Next.js applications.

USAGE:
  next-dynamic-sitemap-generator [options]

OPTIONS:
  -c, --config <path>     Path to config file (default: sitemap.config.js)
  -o, --output <dir>      Output directory (default: public)
  --no-robots            Skip generating robots.txt
  -v, --verbose          Enable verbose output
  -h, --help             Show this help message

EXAMPLES:
  next-dynamic-sitemap-generator
  next-dynamic-sitemap-generator --config ./config/sitemap.js --output ./dist
  next-dynamic-sitemap-generator --no-robots
`);
}

async function main() {
  const options = parseArgs(args);

  if (options.help) {
    printHelp();
    process.exit(0);
  }

  try {
    if (options.verbose) {
      console.log('🔍 Detecting routes and generating sitemap...');
    }

    const result = await generateSitemap({
      configPath: options.config,
      outputDir: options.output,
      generateRobotsTxt: !options['no-robots'],
    });

    console.log('✅ Sitemap generated successfully!');

    if (result.sitemapIndexPath) {
      // Multiple sitemaps with index
      console.log(`📄 Sitemap Index: ${result.sitemapIndexPath}`);
      console.log(`📄 Individual Sitemaps: ${result.sitemapPaths.length} files (${result.totalUrlCount} total URLs)`);

      if (options.verbose) {
        result.sitemaps?.forEach(sitemap => {
          console.log(`   - ${sitemap.id}: ${sitemap.urlCount} URLs`);
        });
      }
    } else {
      // Single sitemap (backward compatibility)
      console.log(`📄 Sitemap: ${result.sitemapPaths[0]} (${result.totalUrlCount} URLs)`);
    }

    if (result.robotsTxtPath) {
      console.log(`🤖 Robots.txt: ${result.robotsTxtPath}`);
    }

    if (options.verbose) {
      console.log(`⏱️  Generation time: ${result.generationTime}ms`);
    }

  } catch (error) {
    console.error('❌ Error generating sitemap:', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled rejection:', reason);
  process.exit(1);
});

main().catch((error) => {
  console.error('❌ Unexpected error:', error);
  process.exit(1);
});
