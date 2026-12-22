import json
from pathlib import Path
rows=[x.split('|') for x in Path('lessons.tsv').read_text().splitlines() if not x.startswith('#')]
extra=[x.split('|') for x in Path('extra.tsv').read_text().splitlines()]
assert len(rows)==len(extra)==84
ls=[]
for i, r in enumerate(rows,1):
 w,t,ask,why,steps,qa,oa,qb,ob,ep,prop,action,end=r
 e=extra[i-1];assert int(e[0])==i
 ls.append(dict(id=i,world=int(w),title=t,ask=ask,why=why,steps=steps.split('>'),questions=[[qa,oa.split('~')],[qb,ob.split('~')],[e[1],e[2].split('~')]],episode=ep,prop=prop,action=action,ending=end,child=1 if i%2 else 2))
p=Path('course-data.js')
old=p.read_text() if p.exists() else ''
tail=old[old.index('// Original authored'): ] if '// Original authored' in old else ''
p.write_text("'use strict';\nconst LESSONS="+json.dumps(ls,ensure_ascii=False,separators=(',',':'))+";\n"+tail)
