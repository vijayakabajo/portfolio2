// A double-clickable copy for reviewing the design without a local server.
// Keep the deployed build separate so normal visitors get lazy-loaded chunks.
import { build } from 'vite'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const result = await build({
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } }
  }
})
const output = result.output
const html = output.find(item => item.fileName === 'index.html').source
const js = output.filter(item => item.type === 'chunk')
const css = output.filter(item => item.fileName.endsWith('.css'))
assert.equal(js.length,1)
assert.equal(css.length,1)
let page = html.replace(/<link [^>]*rel="stylesheet"[^>]*>/, () => '<style>'+css[0].source+'</style>')
  .replace(/<script type="module"[^>]*><\/script>/, () => '<script type="module">'+js[0].code.replaceAll(/<\/script/gi,'<\\/script')+'</script>')
for (const [name, type] of [
  ['vs.svg','image/svg+xml'], ['grain.svg','image/svg+xml'],
  ['bajo.png','image/png'], ['crawler.png','image/png'], ['delivery.png','image/png'],
  ['backend.png','image/png'], ['data.png','image/png'], ['tools.png','image/png'],
  ['code.png','image/png'], ['retail.png','image/png'], ['civic.png','image/png'], ['health.png','image/png'], ['chat.png','image/png'],
  ['heart.png','image/png'], ['star.png','image/png'], ['bolt.png','image/png'], ['sent.png','image/png'],
  ['signature.png','image/png'],
  ['market.png','image/png'], ['municipal.png','image/png'], ['Vijay_Singh_Resume.pdf','application/pdf']
]) {
  const data = readFileSync('public/'+name).toString('base64')
  page=page.replaceAll('/'+name, 'data:'+type+';base64,'+data)
}
assert.ok(page.includes('data:application/pdf;base64,'))
assert.ok(page.includes('data:image/png;base64,'))
assert.ok(!page.includes('src="/assets/'))
mkdirSync('preview',{recursive:true})
writeFileSync('preview/Vijay-Singh-Portfolio.html',page)
console.log('Built preview/Vijay-Singh-Portfolio.html')
