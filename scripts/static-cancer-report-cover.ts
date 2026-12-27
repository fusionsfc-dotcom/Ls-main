import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { InsightItem } from '../src/app/data/insightsData';

export function isCancerReport(report: InsightItem) {
  return (!report.domain || report.domain === 'healthcare') && report.medicalBoard !== 'hospital-ax';
}

export function isStaticCancerReport(report: InsightItem) {
  return report.link.endsWith('.html') && isCancerReport(report);
}

// Check heading ancestry in the pre-rendered markup, skipping embedded code and comments.
export function hasCancerReportCover(html: string, standalone: boolean) {
  const elements: Array<{ name: string; classes: string[] }> = [];
  const tags = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<(\/?)(main|article|section|header|div|h1)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  for (const [, embedded, closing, tag, attributes] of html.matchAll(tags)) {
    if (embedded || !tag) continue;
    const name = tag.toLowerCase();
    if (name === 'h1' && !closing) {
      return elements.some((element, index) => element.classes.includes('ls-cancer-cover') ||
        (standalone && element.classes.includes('hero') && elements[index - 1]?.name === 'main'));
    }
    if (closing) {
      const index = elements.findLastIndex(element => element.name === name);
      if (index !== -1) elements.length = index;
    } else {
      const classes = attributes.match(/\sclass\s*=\s*(["'])(.*?)\1/is)?.[2].split(/\s+/) ?? [];
      elements.push({ name, classes });
    }
  }
  return false;
}

export function readCancerCoverStyles(root: string) {
  return readFileSync(path.join(root, 'src/app/components/reports/cancer-report-cover.css'), 'utf8');
}

export function applyStaticCancerCover(html: string, css: string) {
  return html
    .replace(/<body\b[^>]*>/i, body => {
      if (/\bclass=(["'])/i.test(body)) {
        return body.replace(/\bclass=(["'])/i, 'class=$1ls-cancer-article ');
      }
      return body.replace(/<body/i, '<body class="ls-cancer-article"');
    })
    .replace('</head>', () => `<style id="ls-cancer-cover-styles">${css}</style></head>`);
}
