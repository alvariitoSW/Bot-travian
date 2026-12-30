import sys;sys.path.insert(0,'mm');from lista import *
q=sys.argv[1].split(',');n0,n1=int(sys.argv[2]),int(sys.argv[3]);ar=sys.argv[4:] 
for i in range(n0,n1):
  for k in q:
    if k in S:
      R,DI,t=S[k];m=len(DI);r=R[i%len(R)];d=DI[(i+i//m)%m]
    else:
      r=ar[i%len(ar)];d=AD[k][(i//len(ar))%2];t=A[k]
    print(f'mm/{k}_{i}.wav|{r}|{[2.0,2.3,1.8][i%3]}|{9000+i*37+sum(map(ord,k))}|({d}){t}')
