from restore import *
for stem in ['base-music','base-effects']:
 a=readwav(OUT/(stem+'.wav'))
 print(stem)
 for start,stop in [(29,31),(49.5,52.5),(69.1,71.5),(97.,100),(123.5,125.5),(165.,169.5),(199.,202.)]:
  print('%5.1f'%start,' '.join('%3d'%round(20*np.log10(max(.00001,a[:,i:i+4800].std())))for i in range(sec(start),sec(stop),4800)))
