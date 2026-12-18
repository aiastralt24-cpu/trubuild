import {additions,surfaces,segments} from './range.mjs';
import original from './products.json' with { type: 'json' };
import { blogs } from './blogs.mjs';
import { solutionContent } from './solutionContent.mjs';
export const SITE_URL = (import.meta.env?.VITE_SITE_URL || 'https://www.trubuild.in').replace(/\/$/, '');
const products=[...original,...additions]
const defaults = {
 ...Object.fromEntries(Object.entries(surfaces).map(([id,s])=>['/surface/'+id,[s.name+' Solutions | TruBuild','Select construction type, problems and features to find products for '+s.name+'.']])),
 ...Object.fromEntries(Object.entries(segments).map(([id,[name]])=>['/range/'+id,[name+' Products | TruBuild','Browse the TruBuild '+name+' range and compare products.']])),
 '/dealer':['Become a Dealer or Distributor | TruBuild','Enquire about stocking TruBuild products in your territory.'],
 '/applicator':['Register as an Applicator | TruBuild','Explore the Tru Heroes loyalty programme and register your interest.'],
 '/b2b':['Project Sales | TruBuild','Request specifications and commercial support for your project.'],
 '/walltect':['Walltect Colour Visualiser | TruBuild','Explore illustrative exterior wall colour combinations.'],
  "/search": ["Search Products, Guides & Technical Data | TruBuild", "Find TruBuild products and source-backed guidance for your project."],
  '/calculator/tile-adhesive': ['Tile Adhesive Calculator | TruBuild', 'Estimate tile adhesive quantities and whole bags using published coverage.'],
  '/calculator/grout': ['Tile Grout Calculator | TruBuild', 'Estimate grout quantities from tile size and joint dimensions.'],
  '/calculator/waterproofing': ['Waterproofing Calculator | TruBuild', 'Estimate waterproofing coating quantities and whole packs.'],
  '/calculator/project': ['Project Quotation Workspace | TruBuild', 'Plan multiple applications and project quotations.'],
  '/calculator': ['Project Usage Calculator | TruBuild', 'Plan material quantities, compare whole-pack options and request a project quotation.'],
  '/workspace': ['Sales Workspace | TruBuild', 'Authorised lead and quotation workspace.'],
  '/visualizer': ['Tile & Grout Visualizer | TruBuild', 'Explore tile finishes, grout colours and layouts in a sample room or your own photo. Compare finishes and download your illustrative TruBuild room preview.'],
  '/experience': ['Protection in Every Layer | TruBuild Experience', 'Explore an illustrative roof system through an interactive architectural experience.'],
  '/': ['TruBuild Waterproofing, Tile Adhesives & Repair Solutions', 'Explore Astral TruBuild waterproofing, tile adhesives, grouts and concrete repair materials. Find application guidance, products and technical data sheets.'],
  '/solutions': ['Waterproofing, Tiling & Repair Solutions | TruBuild', 'Find TruBuild solutions for roofs, bathrooms, exterior walls, concrete repair, basements, water tanks, tile installation and joint sealing.'],
  '/products': ['Product Catalogue: Waterproofing & Construction | TruBuild', 'Browse TruBuild waterproofing, tiling, grouting and repair products. Filter by application, compare products and download technical data sheets.'],
  '/blogs': ['Waterproofing, Tiling & Repair Guides | TruBuild', 'Explore 50 practical guides to roof waterproofing, exterior walls, tile adhesives, grout, bathroom leaks, concrete repair, basements and joint sealing.'],
  '/resources': ['Technical Data Sheets & Product Guides | TruBuild', 'Download TruBuild technical data sheets and brochures for waterproofing, tile adhesives, grouts, joint sealants and concrete repair products.'],
  '/about': ['About Astral TruBuild | Construction Solutions', 'Explore TruBuild’s roots in Astral Adhesives, our manufacturing practices and how we help protect buildings with waterproofing, tile adhesives and repair products.'],
  '/contact': ['Contact TruBuild | Product & Technical Enquiries', 'Contact TruBuild for product enquiries and technical assistance. Share your surface, application and project requirements with the team.'],
  '/advisor': ['Find a Product for Your Project | TruBuild', 'Explore TruBuild products by project area, substrate and application requirements with the Product Advisor.'],
  '/compare': ['Compare Products | TruBuild', 'Compare selected TruBuild products, applications and technical specifications.'],
  '/sources': ['Content & Image Sources | TruBuild', 'View the sources used for product information and illustrative imagery on this website.'],
};
export const publicRoutes = [...Object.keys(defaults).filter(x => !['/compare', '/sources', '/experience', '/search'].includes(x)), ...Object.keys(solutionContent).map(id => '/solutions/' + id), ...products.map(p => '/products/' + p.id), ...blogs.map(b => '/blogs/' + b.slug)];
export function metadata(pathname, origin = SITE_URL) {
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const solution = solutionContent[path.split('/')[2]] && /^\/solutions\/[^/]+$/.test(path) ? solutionContent[path.split('/')[2]] : null;
  const p = products.find(item => path === '/products/' + item.id);
  const article = blogs.find(b => path === '/blogs/' + b.slug);
  const known = !!(solution || p || article || defaults[path]);
  const [title, description] = article ? [article.title + ' | TruBuild', article.answer.length > 160 ? article.answer.slice(0,157).replace(/\s+\S*$/, '') + '…' : article.answer] : solution ? [solution.title, solution.description] : p ? [p.name + ' | TruBuild Product & Technical Data', p.description.slice(0, 157).replace(/\s+\S*$/, '') + '…'] : defaults[path] || ['Page Not Found | TruBuild', 'The requested page could not be found. Explore TruBuild products and solutions.'];
  const url = origin + path;
  const image = origin + (p?.image || article?.image || ({roof:'/images/hero-roof-coating.webp',tiling:'/images/hero-interior-floor.webp',wet:'/images/application-wet-v2.webp',exterior:'/images/hero-exterior-home-v3.webp',repair:'/images/application-repair-v2.webp',basement:'/images/application-basement-v2.webp',tanks:'/images/application-tanks-v2.webp',sealants:'/images/application-sealants-v2.webp'}[path.split('/')[2]]) || '/images/architecture.webp');
  const graph = [];
  if (article) {
    graph.push({'@type':'BlogPosting','@id':url+'#article',headline:article.title,description:article.answer,image:[image],datePublished:article.date,dateModified:article.date,inLanguage:'en-IN',mainEntityOfPage:{'@type':'WebPage','@id':url},author:{'@type':'Organization',name:'TruBuild',url:origin+'/about'},publisher:{'@type':'Organization',name:'TruBuild',url:origin},articleSection:article.topic});
    graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Guides & advice',item:origin+'/blogs'},{'@type':'ListItem',position:3,name:article.title,item:url}]});
  }
  if (solution) {
    const pageId = url + '#webpage';
    graph.push({'@type':'WebPage','@id':pageId,url,name:title,description,inLanguage:'en-IN',breadcrumb:{'@id':url+'#breadcrumb'},hasPart:{'@id':url+'#faq'}});
    graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[{ '@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'Solutions',item:origin+'/solutions'},{'@type':'ListItem',position:3,name:solution.heading+' '+solution.accent.replace(/\.$/,''),item:url}]});
    graph.push({'@type':'FAQPage','@id':url+'#faq',isPartOf:{'@id':pageId},mainEntity:solution.faqs.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
  }
  return {title,description,url,image,type:article ? 'article' : 'website',robots:!known || ['/compare','/sources','/experience','/workspace','/search'].includes(path) ? 'noindex, follow' : 'index, follow, max-image-preview:large',schema:graph.length ? {'@context':'https://schema.org','@graph':graph} : null};
}
export const safeJson = value => JSON.stringify(value).replace(/</g,'\\u003c');
export function applyMetadata(path) {
  const data = metadata(path);
  document.title = data.title;
  const set = (key, value, property = false) => {
    const attr = property ? 'property' : 'name';
    let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!tag) { tag = document.createElement('meta'); tag.setAttribute(attr,key); document.head.append(tag); }
    tag.content = value;
  };
  set('description',data.description); set('robots',data.robots);
  for (const [key,value] of Object.entries({'og:title':data.title,'og:description':data.description,'og:url':data.url,'og:image':data.image,'og:type':data.type,'og:site_name':'TruBuild','og:locale':'en_IN'})) set(key,value,true);
  set('twitter:card','summary_large_image');set('twitter:title',data.title);set('twitter:description',data.description);set('twitter:image',data.image);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=data.url;
  document.getElementById('page-schema')?.remove();
  if(data.schema){const script=document.createElement('script');script.id='page-schema';script.type='application/ld+json';script.textContent=safeJson(data.schema);document.head.append(script);}
}
