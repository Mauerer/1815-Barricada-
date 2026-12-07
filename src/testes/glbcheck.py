# confere os .glb: cabeçalho, pedaços, acessores dentro do buffer, min/max, alinhamento
import json,struct,sys,glob,os
ok=0
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*','*.glb'))):
    b=open(f,'rb').read();mg,ver,L=struct.unpack('<III',b[:12]);assert mg==0x46546C67 and ver==2 and L==len(b),f
    jl,jt=struct.unpack('<II',b[12:20]);assert jt==0x4E4F534A and jl%4==0;J=json.loads(b[20:20+jl])
    o=20+jl;bl,bt=struct.unpack('<II',b[o:o+8]);assert bt==0x004E4942 and bl%4==0 and o+8+bl==L;B=b[o+8:o+8+bl];assert J['buffers'][0]['byteLength']<=bl
    for a in J['accessors']:
        v=J['bufferViews'][a['bufferView']];n=a['count'];assert a['componentType']==5126 and a['type']=='VEC3';assert v['byteLength']==n*12 and v['byteOffset']+v['byteLength']<=J['buffers'][0]['byteLength'] and v['byteOffset']%4==0
    p=J['meshes'][0]['primitives'][0];a=J['accessors'][p['attributes']['POSITION']];v=J['bufferViews'][a['bufferView']]
    xs=struct.unpack('<%df'%(a['count']*3),B[v['byteOffset']:v['byteOffset']+v['byteLength']]);mn=[min(xs[k::3]) for k in range(3)];mx=[max(xs[k::3]) for k in range(3)]
    assert all(abs(mn[k]-a['min'][k])<1e-5 and abs(mx[k]-a['max'][k])<1e-5 for k in range(3)),f
    c=J['accessors'][p['attributes']['COLOR_0']];cv=J['bufferViews'][c['bufferView']];cs=struct.unpack('<%df'%(c['count']*3),B[cv['byteOffset']:cv['byteOffset']+cv['byteLength']]);assert 0<=min(cs) and max(cs)<=1.0001
    assert a['count']%3==0;ok+=1
    if ok<=2:print(os.path.basename(f),'vértices',a['count'],'altura %.2f m'%(mx[1]-mn[1]),'largura %.2f m'%(mx[0]-mn[0]))
print(ok,'arquivos .glb conferidos')
