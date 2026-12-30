import json
VO=json.load(open('/home/user/t/mon/voces6.json')) if __import__('os').path.exists('/home/user/t/mon/voces6.json') else []
M='/home/user/t/mon/';s=open(M+'son6_cab.py').read().replace('from edl6 import E,TOT','import sys;sys.path.insert(0,"/home/user/t/mon")\nfrom edl6 import E,TOT,TV,TI,MEZ\nimport json')
s+='''V6=json.load(open('/home/user/t/mon/voces6.json'))
TRU=((e['t0']+.0,-1),(e['t0']+3.6,-3),(e['t1']+2.0,-1),(e['t2']+.8,-2),(e['t3']+1.2,-4))
PEL=[('patas1','p1',.1,2,1),('patas2','p1',.35,2,1),('patas3','p1',.6,3,1),('grito_e1','p1',.55,3,.8),('tajo1','p1',.85,3,1),('tizon1','p1',.9,2,1),('siseo1','p2',.1,1,.8),('tajo2','p2',.55,3,1),('tizon2','p2',.6,3,1),('jadeo1','p2',.8,1,1),('grito_e4','p2',1.1,3,.75),('carne1','p3',0,5,.8),('cae1','p3',.12,5,.8),('grito_e2','p3',.35,4,.7),('carne3','p3',.7,4,.8),('escudo4','p3',.0,1,.7),('grito_e5','p4',.1,1,.8),('patas4','p4',.3,0,1),('jadeo5','p4',.4,3,1)]
TRG=((e['g1']+.1,2),(e['g1']+2.6,0),(e['g1']+4.9,2),(e['g2']+0,0),(e['g2']+2.6,-2),(e['g2']+5.1,2))
AUM=[(0,3),(e['t0']-.05,2),(e['t0'],0),(e['neg'],-1),(e['o1'],4),(e['d1'],4),(e['n1'],0),(e['p1']-.05,1),(e['p1'],-2),(e['g1'],-1),(e['al'],7),(e['vi']+2,7),(e['ho'],7),(e['ki']-1.8,6),(e['ki'],7),(e['ma'],7),(e['ti']-.1,3),(e['ti'],2.5),(TOT,0)]
AFX=[(0,0),(e['p1']-.05,0),(e['p1'],3),(e['g1'],0),(TOT,0)]
'''
s+=open(M+'son6_mus.py').read()+open(M+'son6_col.py').read()
open(M+'son6.py','w').write(s)
