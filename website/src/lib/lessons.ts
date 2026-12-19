import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import GithubSlugger from 'github-slugger';
import { marked, Renderer, type Tokens } from 'marked';
import { questionBank } from './questions';
import { walkthroughs } from './walkthroughs.mjs';

const source = resolve(process.cwd(), '../01-networking');
const base = import.meta.env.BASE_URL;
export const lessonsUrl = `${base}lessons/`;

// Keep the Markdown useful on GitHub as well as under the Pages project path.
function siteLink(href: string) {
  if (href === 'https://mmrjb.github.io/it-security-foundations/') return base;
  const path = href.replace(/^\.\//, '');
  if (path.startsWith('assets/')) return `${base}assets/networking/${path.slice(7)}`;
  if (/^README\.md(?:#.*)?$/i.test(path)) return lessonsUrl;
  const lesson = path.match(/^(\d+[-\w]*)\.md(#.*)?$/);
  if (lesson) return `${lessonsUrl}${lesson[1]}/${lesson[2] ?? ''}`;
  return href;
}

class LessonRenderer extends Renderer {
  sections: { title: string; id: string }[] = [];
  animations: { id: string; label: string }[] = [];
  slugger = new GithubSlugger();

  override heading({ depth, text, tokens }: Tokens.Heading) {
    const id = this.slugger.slug(text);
    if (depth === 2) this.sections.push({ id, title: text });
    return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
  }

  override table(token: Tokens.Table) {
    // Wide subnet tables scroll independently on small screens.
    const section = this.sections.at(-1);
    const label = section ? `aria-labelledby="${section.id}"` : 'aria-label="Data table"';
    return `<div class="lesson-table" role="region" ${label} tabindex="0">${super.table(token)}</div>`;
  }

  override paragraph(token: Tokens.Paragraph) {
    // Replace only standalone images with a known walkthrough. Other Markdown
    // and future illustrations keep the normal image renderer.
    const image = token.tokens.length === 1 ? token.tokens[0] : null;
    if (image?.type !== 'image' || !image.href.startsWith(base+'assets/networking/')) {
      return super.paragraph(token);
    }
    const id = image.href.split('/').pop()?.replace(/\.png$/, '');
    if (!id || !Object.hasOwn(walkthroughs, id)) return super.paragraph(token);
    const {label} = walkthroughs[id as keyof typeof walkthroughs];
    this.animations.push({id, label});
    const gif = base+'walkthroughs/'+id+'.gif';
    const fallback = super.image({...(image as Tokens.Image), href: gif});
    return `<figure class="walkthrough" id="walk-${id}" data-walkthrough="${id}">
      <div class="walk-stage">
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcset="${image.href}">
          ${fallback}
        </picture>
      </div>
      <figcaption>
        <span class="walk-caption" hidden></span>
        <div class="walk-actions">
          <div class="walk-player" hidden>
            <button type="button" class="walk-prev" aria-label="Previous step" title="Previous step">‹</button>
            <button type="button" class="walk-play">Play</button>
            <button type="button" class="walk-next" aria-label="Next step" title="Next step">›</button>
          </div>
          <a href="${image.href}">Original diagram</a>
          <a href="${gif}" download>Download GIF</a>
        </div>
      </figcaption>
    </figure>\n`;
  }

  override image(token: Tokens.Image) {
    const image = super.image(token);
    if (!token.href.startsWith(`${base}assets/networking/`)) return image;
    return `<a href="${encodeURI(token.href)}" class="lesson-figure" title="View full size">${image}</a>`;
  }
}

function readLesson(filename: string) {
  const slug = filename.slice(0, -3);
  const markdown = readFileSync(join(source, filename), 'utf8').trim();
  const heading = markdown.match(/^# +([^\r\n]+)/);
  if (!heading) throw new Error(`Missing lesson title in ${filename}`);
  const title = heading[1].trim();
  const [subject, ...description] = title.split(': ');
  const summary = description.join(': ').replace(/^./, c => c.toUpperCase());
  // The reader supplies its own title, breadcrumbs and previous/next links.
  const body = markdown.slice(heading[0].length)
    .replace(/^(?:\[Previous: .*?\]\(.*?\) \| )?\[Back to Networking\]\(\.\/README\.md\)\s*$/m, '');

  const renderer = new LessonRenderer();
  const html = marked.parse(body, {
    async: false,
    renderer,
    walkTokens(token) {
      if (token.type === 'link' || token.type === 'image') token.href = siteLink(token.href);
    },
  });
  return {
    slug, title, subject, summary, html,
    number: slug.split('-')[0],
    url: `${lessonsUrl}${slug}/`,
    quizUrl: questionBank[slug]?.length ? `${base}quiz/?topic=${slug}` : null,
    sections: renderer.sections,
    animations: renderer.animations,
  };
}

export function getLessons() {
  return readdirSync(source)
    .filter(name => /^\d+[-\w]*\.md$/.test(name))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map(readLesson);
}
