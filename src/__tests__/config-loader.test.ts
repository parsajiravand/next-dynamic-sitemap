import { ConfigLoader } from '../config-loader';

describe('ConfigLoader', () => {
  let loader: ConfigLoader;

  beforeEach(() => {
    loader = new ConfigLoader();
  });

  describe('validateConfig', () => {
    it('should validate a correct config', () => {
      const config = {
        siteUrl: 'https://example.com',
        changefreq: 'daily' as const,
        priority: 0.7,
      };

      const result = loader['validateConfig'](config);

      expect(result.siteUrl).toBe('https://example.com');
      expect(result.changefreq).toBe('daily');
      expect(result.priority).toBe(0.7);
    });

    it('should set default values', () => {
      const config = {
        siteUrl: 'https://example.com',
      };

      const result = loader['validateConfig'](config);

      expect(result.changefreq).toBe('daily');
      expect(result.priority).toBe(0.7);
      expect(result.includeRoot).toBe(true);
    });

    it('should validate siteUrl format', () => {
      const config = {
        siteUrl: 'invalid-url',
      };

      expect(() => loader['validateConfig'](config)).toThrow(
        'siteUrl must be a valid URL'
      );
    });

    it('should validate priority range', () => {
      const config = {
        siteUrl: 'https://example.com',
        priority: 1.5,
      };

      expect(() => loader['validateConfig'](config)).toThrow(
        'priority must be between 0.0 and 1.0'
      );
    });
  });
});
