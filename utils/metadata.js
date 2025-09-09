import axios from 'axios';
import * as cheerio from 'cheerio';

export async function fetchMetadata(url) {
  // Short-circuit in tests to avoid network calls and flakiness
  if (process.env.NODE_ENV === 'test') {
    return { ogTitle: '', ogDescription: '', ogImage: '' };
  }
  try {
    const { data: html } = await axios.get(url, { timeout: 8000, maxContentLength: 2_000_000 });
    const $ = cheerio.load(html);
    const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').text() || '';
    const ogDescription =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      '';
    const ogImage = $('meta[property="og:image"]').attr('content') || '';
    return { ogTitle, ogDescription, ogImage };
  } catch {
    return { ogTitle: '', ogDescription: '', ogImage: '' };
  }
}
