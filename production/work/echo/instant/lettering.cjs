'use strict'
// Embed both cuts for consistent title and gesture typography, even from disk.
const fs=require('node:fs'),path=require('node:path')
const read=(name)=>fs.readFileSync(path.join(__dirname,'../..',name))
const fontCss=[500,700].map(weight=>'@font-face{font-family:"DM Sans";font-style:normal;font-weight:'+weight+';font-display:swap;src:url("data:font/woff2;base64,'+read('dm-sans-latin-'+weight+'-normal.woff2').toString('base64')+'") format("woff2")}').join('\n')
const copyright=read('cut/dm-sans-license.txt').toString().replaceAll('*/','* /')
module.exports={fonts:'/*!\n'+copyright+'\n*/\n'+fontCss+'\n',mark:fs.readFileSync(path.join(__dirname,'player/wordmark.svg'),'utf8').trim()}
