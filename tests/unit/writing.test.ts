import {describe,it,expect} from 'vitest';
import {articleBlocks,readingMinutes,safeArticleHref} from '../../src/lib/writing';
import {dataSchema} from '../../src/lib/registry';
describe('technical writing',()=>{
 it('keeps fenced code literal and separates headings, paragraphs, and lists',()=>{const body='## A useful idea\n\nA paragraph.\n\n- First\n- Second\n\n```tsx\nconst sample = "<script>";\n```';const blocks=articleBlocks(body);expect(blocks.map(b=>b.type)).toEqual(['heading','paragraph','list','code']);expect(blocks[2].items).toEqual(['First','Second']);expect(blocks[3].text).toContain('<script>');expect(blocks[3].language).toBe('tsx');});
 it('rejects script URLs, credentials, protocol-relative links and data URLs',()=>{for(const url of ['javascript:alert(1)','//evil.example','data:text/html,hello','https://user:secret@example.com'])expect(safeArticleHref(url)).toBeUndefined();expect(safeArticleHref('/pages/projects')).toBe('/pages/projects');expect(safeArticleHref('https://example.com/article')).toBe('https://example.com/article');});
 it('calculates reading time from content rather than fabricated metadata',()=>{expect(readingMinutes('one two')).toBe(1);expect(readingMinutes(Array(441).fill('word').join(' '))).toBe(3);});
 it('uses the persistent CMS post schema with draft-compatible defaults',()=>{expect(dataSchema('post').safeParse({body:'A private draft.',category:'Engineering',tags:['React']}).success).toBe(true);expect(dataSchema('post').safeParse({body:'Text',image:'private-key'}).success).toBe(false);});
});
