import json,sys,os,urllib.request
H={'User-Agent':'asset-fetch'}; g=lambda u: urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=100).read()
for i in sys.argv[1:]:
    j=json.loads(g('https://api.polyhaven.com/files/'+i))
    for k,n in (('Diffuse','diff'),('nor_gl','nor'),('Displacement','disp')):
        if k in j:
            assert i.replace('_','').isalnum(); open(f'/opt/bl/tex/{i}_{n}.jpg','wb').write(g(j[k]['2k']['jpg']['url']))
    print(i,[k for k in j][:9])
