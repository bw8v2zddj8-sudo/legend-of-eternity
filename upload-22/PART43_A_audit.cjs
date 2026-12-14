const fs = require('node:fs')
const path = require('node:path')
const {createRequire} = require('node:module')
const missing = new Set()
for(const file of fs.readdirSync(__dirname+'/server').filter(f=>f.endsWith('.js'))){
  const name=path.join(__dirname,'server',file)
  const resolver=createRequire(name)
  for(const [,dep] of fs.readFileSync(name,'utf8').matchAll(/require\(\s*['"](\.[^'"]+)['"]\s*\)/g)){
    try {resolver.resolve(dep)}
    catch {missing.add(dep);console.log(file,dep)}
  }
}
console.log('Missing modules:',missing.size)
const manifest=fs.existsSync(__dirname+'/package.json')
if(!manifest) console.log('Missing package.json')
if(!manifest||missing.size) process.exitCode=1
