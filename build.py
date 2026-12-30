import json,glob,sys,collections
src,out=sys.argv[1],sys.argv[2]
TAGS=dict(x.split('=',1) for x in open(sys.argv[3],encoding='utf-8').read().strip().split('|'))
ser={str(int(s['id'])).zfill(4):s['name'] for s in json.load(open(src+'/shared/browse_filters-units.json',encoding='utf-8'))['series']}
rows={}
for f in sorted(glob.glob(src+'/units/page-*.json')):
    for r in json.load(open(f,encoding='utf-8'))['rows']:rows[r['id']]=r
c=collections.Counter();miss=set();L=[]
for i,r in sorted(rows.items()):
    if r['rarity'] not in ('UR','SSR'):continue
    c[r['rarity']]+=1;c[r['role']]+=1
    t=[x for x in (r.get('tag_ids') or [])]
    miss|={x for x in t if x not in TAGS}
    if i[1:5] not in ser:c['noseries']+=1
    L.append([i,r['name'],r['rarity'],r['role'],i[1:5],t,r['HP'],r['EN'],r['ATK'],r['DEF'],r['MOB'],r['MOV']])
print(len(L),dict(c),miss,sum(1 for x in L if not x[5]))
open(out+'/units.json','w',encoding='utf-8').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in L)+'\n]\n')
json.dump({'tags':TAGS,'series':ser},open(out+'/meta.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
import runpy,pathlib
runpy.run_path(str(pathlib.Path(out)/'prepare_ur_images.py'),run_name='__main__')
