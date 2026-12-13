const cues=[
 [4.91,8.4,'How far can AI get\nbefore it needs us?'],
 [8.91,12.78,'Researchers gave AI agents\nsoftware tasks to finish alone.'],
 [13.31,17.92,'They measured each task by how long\nit took a human expert.'],
 [18.89,23.29,'At even odds of success, an early AI\ncould handle a few minutes of work.'],
 [23.85,26.57,'A later model managed an hour.'],
 [27.22,30.51,'Then most of an afternoon.'],
 [31.11,35.61,'That measure of AI capability\ndoubled every few months.'],
 [37.46,41.04,'But whose clock were we watching?'],
 [42.7,46.96,'We measured the expert’s time.\nThe machine keeps its own.'],
 [48.68,52.74,'Imagine it can do a day’s work\nwhile you ride home.'],
 [54.01,58.04,'You get off the train.\nYour project is finished.'],
 [60.21,64.46,'What would you ask it to do tomorrow?'],
 [66.52,69.74,'What if you asked for a better AI?'],
 [72.46,76.73,'Somewhere in this room,\na machine proposes a change.'],
 [78.12,82.49,'Another runs the test.'],
 [84.26,88.71,'Most ideas fail.'],
 [89.54,93.34,'One makes the next test cheaper.'],
 [94.1,97.82,'So the room tries more ideas.'],
 [99.19,103.64,'Including ways to improve\nthe machine that had the idea.'],
 [107.45,111.51,'There would still be limits.'],
 [112.45,116.46,'Chips take time to make.'],
 [118.62,122.66,'Power has to come from somewhere.'],
 [124.14,127.75,'Even a signal has a speed limit.'],
 [129.38,133.76,'But think of how much can happen\nbetween a question…'],
 [135.62,138.96,'…and the answer.'],
 [142.16,146.25,'What if the answer is a design?'],
 [147.03,151.39,'A machine that learns how to learn\na little faster.'],
 [153.13,156.63,'Its first task is familiar.'],
 [157.41,160.88,'Build the next one.'],
 [162.07,166.28,'How many generations could pass\nbefore your stop?'],
 [168.03,172.24,'A future we can no longer predict.\nThe singularity.'],
 [176.69,180.52,'We picture it somewhere up ahead.'],
 [182.14,185.26,'What would it look like\nfrom the other side?']
]
const chapters=[[0,'Night Line'],[12,'The city'],[36,'Borrowed time'],[71,'The machine'],[106,'Orbit'],[141,'The next one'],[176,'The singularity'],[193.6,'Arrival']]
function words(t,tall=false){
 let a=cues.find(([l,r])=>l<=t&&r>t)
 if(!a)return ['',0]
 return [tall?a[2]:a[2].replace('\n',' '),sm(a[0],a[0]+.265,t)*sm(a[1],a[1]-.26,t)]
}


