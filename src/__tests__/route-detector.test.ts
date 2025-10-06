import { RouteDetector } from '../route-detector';

describe('RouteDetector', () => {
  let detector: RouteDetector;

  beforeEach(() => {
    detector = new RouteDetector();
  });

  describe('fileToRoute', () => {
    it('should convert file paths to routes correctly', () => {
      expect(detector['fileToRoute']('index.js')).toBe('/');
      expect(detector['fileToRoute']('about.js')).toBe('/about');
      expect(detector['fileToRoute']('blog/post.js')).toBe('/blog/post');
      expect(detector['fileToRoute']('blog/index.js')).toBe('/blog');
    });
  });

  describe('appFileToRoute', () => {
    it('should convert app directory file paths to routes', () => {
      expect(detector['appFileToRoute']('page.js')).toBe('/');
      expect(detector['appFileToRoute']('about/page.js')).toBe('/about');
      expect(detector['appFileToRoute']('blog/post/page.js')).toBe('/blog/post');
    });
  });

  describe('isValidPageFile', () => {
    it('should validate page file extensions', () => {
      expect(detector['isValidPageFile']('page.js')).toBe(true);
      expect(detector['isValidPageFile']('page.tsx')).toBe(true);
      expect(detector['isValidPageFile']('page.ts')).toBe(true);
      expect(detector['isValidPageFile']('page.jsx')).toBe(true);
      expect(detector['isValidPageFile']('page.json')).toBe(false);
      expect(detector['isValidPageFile']('page.css')).toBe(false);
    });
  });
});
