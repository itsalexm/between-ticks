from timbre import *
stems=[('platform',0),('winter',60),('memory',115),('answer',165),('environment',0)]
def stemdata():
    music=np.zeros((2,224*S),dtype='f')
    fx=np.zeros_like(music)
    for name,start in stems:
        if (ROOT/(name+'.npy')).is_file():put(music if name!='environment' else fx,start-1,np.load(ROOT/(name+'.npy'),mmap_mode='r'))
    return music,fx
def loud(x):
    db=lambda x:np.round(10*np.log10(np.maximum(x,1e-10))).astype('i')
    return db(np.mean(x.reshape(2,224,S)**2,axis=(0,2)))
if __name__=='__main__':
    x,y=stemdata()
    for name,v in [('music',x),('fx',y)]:
        print(name)
        db=loud(v)
        for i in range(0,len(db),10):print(i,*db[i:i+10])

