const fs=require('fs')
const cues=Function(fs.readFileSync('captions.js','utf8')+';return cues')()
function stamp(t){
 return '0:'+String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0')
}
for(let tall of [false,true]){
 let [w,h,sz,bottom]=tall?[720,1280,33,249]:[1440,666,34,64]
 let file='[Script Info]\nTitle: Night Line\nScriptType: v4.00+\nPlayResX: '+w+'\nPlayResY: '+h+'\nScaledBorderAndShadow: yes\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Default,Segoe UI Semibold,'+sz+',&H00F2F9FF,&H000000FF,&H58060708,&H9806090B,0,0,0,0,100,100,0,0,1,1.7,2.1,2,28,28,'+bottom+',1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n'
 for(let [a,b,s] of cues){
  file+='Dialogue: 0,'+stamp(a)+','+stamp(b)+',Default,,0,0,0,,{\\fad(235,235)\\blur0.44}'+s.replace('\n',tall?'\\N':' ')+'\n'
 }
 fs.writeFileSync(tall?'portrait.ass':'wide.ass',file)
}
