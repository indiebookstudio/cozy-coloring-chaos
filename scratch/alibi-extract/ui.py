import json
from pathlib import Path
p=Path('alibi-per-due/locales/it/common.json'); d=json.loads(p.read_text(encoding='utf-8')); d['hints'].update(phase1Title='Indagine 1',phase2Title='Indagine 2',phase3Title='Indagine 3');d['hints']['levelNames']['3']='Livello 3 · Aiuto più esplicito'; d['menu']['solution']['title']='Soluzione / Epilogo'; p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
for file in ('alibi-per-due/app/case01/main.js','alibi-per-due/it/r7n3bcxq/01.html'):
 p=Path(file); p.write_text(p.read_text(encoding='utf-8').replace('2.2','2.3'),encoding='utf-8')
