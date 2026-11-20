import {describe,it,expect} from 'vitest';
import {dataSchema,type Entry} from '../../src/lib/registry';
import {uniqueProjects,projectImage} from '../../src/lib/project-presentation';
const entry=(slug:string,data:Entry['data']):Entry=>({id:slug,kind:'project',title:slug,slug,status:'published',order:0,featured:false,revision:1,data});
describe('project publication presentation',()=>{
 it('groups deployed versions by product family',()=>{expect(uniqueProjects([entry('one',{family:'store'}),entry('two',{family:'store'}),entry('three',{family:'career'})]).map(e=>e.slug)).toEqual(['one','three']);});
 it('normalizes source URLs when a family is not set',()=>{expect(uniqueProjects([entry('one',{githubUrl:'https://github.com/Owner/Repo.git'}),entry('two',{githubUrl:'https://github.com/owner/repo/'})])).toHaveLength(1);});
 it('accepts captured assets and rejects arbitrary local paths and script URLs',()=>{const schema=dataSchema('project');expect(schema.safeParse({screenshot:'/project-previews/store/desktop.webp'}).success).toBe(true);expect(schema.safeParse({screenshot:'/admin/secrets'}).success).toBe(false);expect(schema.safeParse({screenshot:'javascript:alert(1)'}).success).toBe(false);});
 it('prefers an explicitly selected CMS cover over captured screenshots',()=>{expect(projectImage(entry('one',{thumbnail:'abc',screenshot:'/project-previews/store/desktop.webp'}))).toBe('/api/media/abc');});
});
