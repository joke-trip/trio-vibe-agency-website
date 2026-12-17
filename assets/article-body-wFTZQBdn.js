var e=e=>e.replace(/[.*+?^${}()|[\]\\]/g,`\\$&`),t=new Set([`WhatsApp`,`YouTube`,`LinkedIn`,`PowerPoint`,`WordPress`,`JavaScript`,`TypeScript`,`TikTok`,`ChatGPT`,`OpenAI`,`MacBook`,`PlayStation`,`AirPods`,`FaceTime`]);function n(e){let t=[],n=e.split(`
`),r=[],i=e=>/^\s*-\s+/.test(e),a=e=>e.replace(/^\s*-\s+/,``).trim();for(let e=0;e<n.length;e++){let o=(n[e]??``).trim(),s=/^(Part \d+ of \d+|المحطة \d+ من \d+)$/.test(o),c=/^(خريطة المقال|Article map|Article guide)$/.test(o),l=null;if(o.length>=6&&o.length%2==0){let e=o.slice(0,o.length/2);e+e===o&&(l=e)}let u=!1;if(!s&&!c&&o&&o.length<=70&&!o.startsWith(`#`)&&!o.startsWith(`-`)&&!o.startsWith(`*`)&&!/[.!؟?]$/.test(o)){let t=e+1;for(;t<n.length&&!(n[t]??``).trim();)t++;t<n.length&&i(n[t]??``)&&a(n[t]??``)===o&&(u=!0)}if(s||c||l||u){let d=[],f=l??(u?o:null),p=e+1,m=p;for(;m<n.length&&!(n[m]??``).trim();)m++;for((s||c)&&m<n.length&&!i(n[m]??``)&&(n[m]??``).trim().length<=80&&!(n[m]??``).trim().startsWith(`#`)&&(f=(n[m]??``).trim(),p=m+1);p<n.length;){let e=n[p]??``;if(!e.trim()){p++;continue}if(i(e)){d.push(a(e)),p++;continue}break}if(d.length>=1){f&&t.push(f);for(let e of d)if(c){for(let n of e.matchAll(/\*\*([^*]+)\*\*/g))t.push((n[1]??``).trim());for(let n of e.matchAll(/(?<!\*)\*([^*]+)\*(?!\*)/g))t.push((n[1]??``).trim())}else t.push(e.replace(/[*_`]/g,``).trim());e=p-1,r.push(``);continue}}r.push(n[e]??``)}return{text:r.join(`
`),titles:t}}function r(r,i){r=r.replace(/\n#{1,3}\s*(Keep investigating|كمّل التحقيق|كمل التحقيق)[\s\S]*$/i,``);let a=r.replace(/\r\n?/g,`
`).replace(/\\n/g,`
`).replace(/\\([[\]()#*_`])/g,`$1`).replace(/\[([^\]]+)\]\s+\(([^)\s]+)\)/g,`[$1]($2)`).replace(/([^\n#])\s*(#{2,3})\s+/g,`$1

$2 `).replace(/^\s*(#{2,3})\s*/gm,`$1 `);a=a.replace(/\s*Continue with(.+?)\*↓\*\s*\*{4,}Part \d+ of \d+\*\*Article guidePart \d+ of \d+/g,`

`).replace(/\s*نكمّل الرحلة(.+?)\*↓\*\*{4,}\d+ من \d+ · \1\*\*الخريطةالمحطة \d+ من \d+/g,`

`);let o=n(a);a=o.text;let s=[...new Set(o.titles.filter(e=>e.length>=3))].sort((e,t)=>t.length-e.length);for(let t of s){let n=RegExp(`(?:Continue with|نكمّل مع|نكمّل الرحلة)?\\s*${e(t)}\\*↓\\*\\*?\\d+\\s*${e(t)}`,`g`);a=a.replace(n,`\n\n## ${t}\n\n`)}a=a.replace(/([^\n]{8,80})\*↓\*\*?\d+\1/g,`

## $1

`),a=a.replace(/\*↓\*\*?\d*/g,`

`),a=a.replace(/(\S)\s*\*\*\*\*(?=[\p{L}])/gu,`$1** **`),a=a.split(/\n\n+/).map(e=>{let t=e.trimStart();if(t.startsWith(`#`)||t.startsWith(`- `)||t.startsWith(`>`))return e;for(let e of s){if(!t.startsWith(e))continue;let n=t.slice(e.length);if(!n.trim())return`## ${e}`;if(/^[\p{L}\p{N}*«"“(]/u.test(n)||/^\s+/.test(n)&&n.trim().length>40)return`## ${e}\n\n${n.trimStart()}`}return e}).join(`

`),a=a.split(/\n\n+/).map(e=>{let t=e.trim();if(t.startsWith(`- `)||t.startsWith(`#`))return e;let n=[...t.matchAll(/\*\d+\*\*\*/g)];if(n.length<2)return e;let r=n[0]?.index??0;return[t.slice(0,r).trim(),t.slice(r).split(/(?=\*\d+\*\*\*)/).map(e=>e.trim()).filter(Boolean).map(e=>`- ${e}`).join(`
`)].filter(Boolean).join(`

`)}).join(`

`),a=a.replace(/\*(\d+)\*\*\*/g,`**$1. `).replace(/^- \*(\d+)\*(?!\*)\s*/gm,`- **$1.** `),a=a.split(/\n\n+/).filter(e=>{let t=e.trim();return!(/Firststep|أولخطوة/.test(t)&&/Trio Vibe$/.test(t)&&t.length<220)}).join(`

`),a=a.split(/\n\n+/).map(e=>{let t=e.trim();if(t.includes(`
`)||!t.startsWith(`**`))return e;let n=[...t.matchAll(/(?:^|\s)\*\*([^\s*][^*\n]{0,46}?)\s*\*\*(?=[\p{L}«"“(])/gu)].filter(e=>!/[.:;!?؟]$/.test((e[1]??``).trim())&&!(e[1]??``).includes(`. `));if(n.length<3||(n[0]?.index??1)>0)return e;let r=n.map((e,r)=>{let i=(e.index??0)+e[0].length,a=r+1<n.length?n[r+1]?.index??t.length:t.length;return[(e[1]??``).trim(),t.slice(i,a).trim()]});if(r.some(e=>!e[1]))return e;let a=i===`ar`?`| العنصر | التفاصيل |`:`| Item | Details |`,o=e=>e.replace(/\|/g,`\\|`);return[a,`| --- | --- |`,...r.map(([e,t])=>`| **${o(e)}** | ${o(t)} |`)].join(`
`)}).join(`

`),a=a.split(/\n\n+/).map(e=>e.split(/(`[^`]*`)/g).map((e,t)=>{if(t%2==1)return e;let n=[...e.matchAll(/\*\*/g)];if(!n.length)return e;let r=new Set,i=[];n.forEach((t,n)=>{let a=t.index??0,o=a>0?e[a-1]??``:``,s=e[a+2]??``,c=s!==``&&!/\s/.test(s);o!==``&&!/\s/.test(o)&&i.length?(r.add(i.pop()??-1),r.add(n)):c&&i.push(n)});let a=``,o=0;return n.forEach((t,n)=>{let i=t.index??0;a+=e.slice(o,i),r.has(n)&&(a+=`**`),o=i+2}),a+e.slice(o)}).join(``)).join(`

`),a=a.split(/\n\n+/).map(e=>{let t=[...e.matchAll(/(?<!\*)\*(?!\*)/g)];if(!t.length)return e;let n=new Set,r=[];t.forEach((t,i)=>{let a=t.index??0,o=a>0?e[a-1]??``:``,s=e[a+1]??``,c=e.slice(e.lastIndexOf(`
`,a-1)+1,a);if(/^\s*$/.test(c)&&s===` `){n.add(i);return}let l=s!==``&&!/\s/.test(s);o!==``&&!/\s/.test(o)&&r.length?(n.add(r.pop()??-1),n.add(i)):l&&r.push(i)});let i=``,a=0;return t.forEach((t,r)=>{let o=t.index??0;i+=e.slice(a,o),n.has(r)&&(i+=`*`),a=o+1}),i+e.slice(a)}).join(`

`);let c=[];return a=a.replace(/\]\([^)]*\)|https?:\/\/\S+/g,e=>(c.push(e),`\u0000${c.length-1}\u0000`)),a=a.replace(/(\*\*[^\s*][^*\n]*[^\s*]\*\*|\*\*[^\s*]\*\*)(?=[\p{L}])/gu,`$1 `).replace(/([\p{L}])(?=\*\*[\p{L}«"“])/gu,`$1 `).replace(/([؟?])(?=[\p{L}])/gu,`$1 `).replace(/\b([A-Za-z]*[a-z]{2,})([A-Z][a-z]{2,})\b/g,(e,n,r)=>t.has(e)?e:`${n} ${r}`).replace(/\*\*\*/g,`** `),a=a.replace(/\u0000(\d+)\u0000/g,(e,t)=>c[Number(t)]??``),a.replace(/\n{3,}/g,`

`).trim()}var i={en:200,ar:180};function a(e){return e.replace(/!\[([^\]]*)\]\([^)]*\)/g,`$1`).replace(/\[([^\]]+)\]\([^)]*\)/g,`$1`).replace(/<[^>]+>/g,` `).replace(/[#>*_`|~-]+/g,` `).split(/\s+/).filter(e=>/[\p{L}\p{N}]/u.test(e)).length}function o(e,t){return Math.max(1,Math.ceil(a(e)/i[t]))}export{o as n,r as t};