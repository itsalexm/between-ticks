// The frame numbers also index the sound edit. All other coordinates are in
// fractions of the short side of the exposed picture, independent of letterbox.
const BEATS=[
 {id:'clock',at:730,action:'Set time in motion',cue:'wind',distance:.388,guide:'Drag the red hand clockwise'},
 {id:'socket',at:1223,action:'Make contact',cue:'connect',distance:.42,guide:'Slide the plug into the port'},
 {id:'grid',at:1688,action:'Lift the spark',cue:'lift',distance:.339,guide:'Drag the gold spark upward',fine:'the spark'},
 {id:'crystal',at:2354,action:'Hold the snowflake',cue:'thaw',duration:1.03,guide:'Hold the center of the snowflake',fine:'the snowflake'},
 {id:'dawn',at:2990,action:'Open the iris',cue:'iris',distance:.251,guide:'Drag from the center to the rim',fine:'the iris'},
 {id:'wave',at:4032,action:'Tap back twice',cue:'reply',guide:'Tap the glass twice to answer her',fine:'twice'}
]
const SECOND_KNOCK={...BEATS[5],at:4058,echo:true}
function gestureAnchor(id,ar,echo=false){
 let x=.5,y=.5,sx=Math.min(1,1/ar),sy=Math.min(1,ar)
 if(id==='clock'){x-=.199*sx;y-=.336*sy}
 else if(id==='grid')y+=.09*sy
 else if(id==='crystal')y+=.011*sy
 else if(id==='wave'){
   if(echo){x=ar<1?.509:.536;y=ar<1?.535:.568}
   else{x=ar<1?.704:.605;y=ar<1?.585:.7095}
 }
 return {cx:x,cy:y}
}
