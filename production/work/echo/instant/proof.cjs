// Scratch projection for input and timing rehearsal. Does not create deliverables.
const fs=require('node:fs'),{spawnSync}=require('node:child_process')
process.chdir(__dirname)
function run(args){
 const r=spawnSync('../../package/ffmpeg.exe',['-y','-hide_banner','-loglevel','error','-threads','3',...args],{stdio:'inherit'})
 if(r.status)throw Error('Projection')
}
for(let aspect of process.argv.slice(2)){
 const tall=aspect==='phone',w=tall?432:960,h=tall?768:458
 const m=(a,b)=>'renders/check-'+(tall?'portrait-1080x1920':'wide-1920x914')+'-f'+a+'-'+b+'-lucent.mp4'
 const take=(file,start=0)=>['-ss',String(start),'-i',file]
 const still=(x='opening'+(tall?'-p':'')+'.jpg')=>['-loop','1','-framerate','24','-i','site/'+x]
 const baked=name=>['-framerate','24','-i','../bakes/'+name+'/f%04d.jpg']
 const args=[]
 const chunks=[
  [6,baked('terminal')],[12,baked('goodbye')],[58,take(m(432,1824))],[5,baked('commute')],
  [79,fs.existsSync(m(1944,tall?3840:3900))?take(m(1944,tall?3840:3900)):take('renders/check-wide-1920x914-f1944-3900-lucent.mp4')],
  [10,still('opening.jpg')],[46,fs.existsSync(m(4080,5184))?take(m(4080,5184)):take('renders/check-wide-1920x914-f4080-5184-lucent.mp4')]
 ]
 let filter=''
 chunks.forEach(([length,src],i)=>{
   args.push('-threads','2','-t',String(length),...src)
   filter+='['+i+':v]scale='+w+':'+h+':force_original_aspect_ratio=increase,crop='+w+':'+h+',setsar=1,format=yuv420p,tpad=stop_mode=clone:stop_duration='+length+',trim=end_frame='+24*length+',setpts=PTS-STARTPTS[v'+i+'];'
 })
 filter+=chunks.map((_,i)=>'[v'+i+']').join('')+'concat=n='+chunks.length+':v=1:a=0[film]'
 if(fs.existsSync('site/'+aspect+'.mp4'))throw Error('A movie already exists')
 run([...args,'-i','../sound/instant/instant.m4a','-filter_complex_threads','3','-filter_complex',filter,'-map','[film]','-map',chunks.length+':a','-c:v','libx264','-crf','22','-preset','ultrafast','-threads','5','-r','24','-pix_fmt','yuv420p','-g','24','-c:a','copy','-movflags','+faststart','site/'+aspect+'.mp4'])
 console.log('Rehearsal print',aspect)
}
