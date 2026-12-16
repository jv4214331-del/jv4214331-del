import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const paths=[];
const ctx=new Proxy({moveTo(x,y){paths.push([x,y])}}, {get:(o,k)=>o[k]??(()=>{})});
const elements=new Map();
function select(id){
  if(!elements.has(id)) elements.set(id,{
    clientWidth:800,clientHeight:250,getContext:()=>ctx,
    append(){}, setAttribute(k,v){this[k]=v}, click(){this.onclick()}
  });
  return elements.get(id);
}
const env={window:{},devicePixelRatio:1, document:{querySelector:select,createElement:()=>({append(){}})}};
runInNewContext(html.split('<script>')[1].split('</script>')[0],env);
assert.equal(paths.length,2); // pen lifted once across the gap
assert.ok(select('#gaps').textContent.endsWith(': 1'));
select('#cursor').value=32;
select('#cursor').oninput();
assert.equal(select('#ph b').textContent,'8.50');
runInNewContext("key='ec';draw()",env);
assert.equal(select('#ec')['aria-pressed'],true);
const open=text=>select('#file').onchange({target:{files:[{name:'export.json',text:async()=>text}]}});
await open(readFileSync(new URL('../sample.json',import.meta.url),'utf8'));
assert.equal(select('#name').textContent,'export.json');
await open('[]');
assert.ok(select('#error').textContent);
assert.equal(select('#name').textContent,'export.json');
console.log('Dashboard logic OK');
