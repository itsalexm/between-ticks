'use strict'
// For a screening of the current master while the bandwidth tiers encode.
const fs=require('node:fs')
process.chdir(__dirname)
const live=fs.readFileSync('site/index.html','utf8').replace('<head>','<head><base href="../">')
  .replace("asset(name+(lightPrint?'-lite':'')+'.mp4')","asset('preview/dailies-'+name+'.mp4')")
if(!live.includes('preview/dailies-'))throw Error('No daily footage linked')
fs.writeFileSync('preview/dailies.html',live)
