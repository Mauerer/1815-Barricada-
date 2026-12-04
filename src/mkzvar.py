# cola lp_zvar.js dentro do lowpoly.js (entre as marcas)
import os
D=os.path.dirname(os.path.abspath(__file__));s=open(D+'/lp_zvar.js').read();L=open(D+'/lowpoly.js').read()
A='// <<ZVAR\n';Z='// ZVAR>>\n';L=L[:L.index(A)]+A+s+Z+L[L.index(Z)+len(Z):];open(D+'/lowpoly.js','w').write(L);print('zvar ok',len(L))
