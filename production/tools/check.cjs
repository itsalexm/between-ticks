'use strict'
// A source checkout can be checked without FFmpeg, Blender or a GPU.
// The actual localhost shader test is described in README.md.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),echo=path.join(root,'work/echo')
const get=k=>fs.readFileSync(path.join(root,k),'utf8').replace(/^\uFEFF/,'')
const json=k=>JSON.parse(get(k))
const file=k=>{const f=path.resolve(root,k);assert(fs.existsSync(f)&&fs.statSync(f).size>0,'Missing '+k)}
const editor=require(path.join(echo,'instant/editor.cjs'))
const prod=editor.engine()
assert.equal(editor.modules.length,23)
for(const n of [...editor.modules,...Object.values(prod.pictures),...Object.values(editor.lenses)])file(path.relative(root,path.resolve(echo,n)))
for(const obj of ['makeClock','makeOptic','makeSprint','makeParallel','makePlates','makeCrystal','makeMicro','makeForge','makeRevolutions','makeHorizon','lightPathTable'])assert(prod.js.includes('function '+obj+'('),obj)
const page=editor.lab(new URLSearchParams())
for(const part of ['#version 300 es','inspectFilm','function photograph','source/cast.bin','function lastWords','WebGL 2'])assert(page.includes(part),part)
new vm.Script(prod.js+'\n'+editor.read('instant/view.js'))
const cuts=json('work/echo/instant/shots.json')
assert.deepEqual(cuts.map(x=>x[0]),['terminal','goodbye','swoop','commute','ascent','after'])
const scenes=json('work/echo/real/scenes.json')
assert.equal(Object.keys(scenes).length,17)
for(const name of [...Object.keys(scenes),'answer'])file('work/echo/real/'+name+'.blend')
for(const [name,a,b] of cuts)assert.equal(scenes[name].frames[1],Math.round((b-a)*24))
const frames={terminal:[1,78],enamel:[121],goodbye:[121,127,235],redline:[1,15,84,144],swoop:[13],commute:[46],ascent:[13],after:[1,3,37,157],answer:[110,123]}
for(const [shot,keys] of Object.entries(frames))for(const n of keys)file('work/echo/bakes/'+shot+'/f'+String(n).padStart(4,'0')+'.jpg')
file('work/echo/instant/work/cast.bin')
const cues=json('work/echo/instant/tests/listening/final/edit.json')
assert.equal(cues.length,25)
for(let i=0;i<cues.length;i++){
 const c=cues[i]
 assert(c.text&&c.outSec>c.inSec&&c.inSec>=(cues[i-1]?.outSec||0)&&c.outSec<216)
}
for(const [n,m] of [['captions.vtt',36],['captions-voice.vtt',73]])assert.equal(get('delivery/'+n).split('-->').length-1,m)
for(const f of ['terminal','departure','enamel','watch_cast','redline','commute','ascent','departure_insert','departure_after','shop','device_bt'])file('work/echo/real/'+f+'.py')
console.log('Source check passed | '+editor.modules.length+' modules | '+Object.keys(prod.pictures).length+' texture inputs | 18 Blender files | 19 original plates | 25 narration cues.')
console.log('For a GPU test run node work/echo/instant/serve.cjs and open http://127.0.0.1:5500/')
