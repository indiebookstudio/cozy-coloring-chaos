import json
import re
from pathlib import Path
from pypdf import PdfReader

trivia = Path(r'C:\Users\Marco\Desktop\LIBRI\Books\Lucas.C.Morica\Trivia')
source = trivia / 'Manoscritto' / 'Revisione.Casi'
output = Path('alibi-per-due/locales/it/cases')
kdp_dir = trivia / 'WORK' / 'Edizione.KDP'
kdp = PdfReader(kdp_dir / 'ALIBI_PER_DUE_Interno_KDP.pdf')
starts = {entry['case']: entry['start'] for entry in json.loads((kdp_dir / 'sorgente/casi_finali.json').read_text(encoding='utf-8-sig'))}
starts[1] = 8

culprits = {
    2: ('Hanna Berg', 'La libraia antiquaria'), 3: ('Julian Weber', 'Il giornalista'),
    4: ('Sonia Mirek', 'La funzionaria del deposito'), 5: ('Felix Bauer', 'L’avvocato'),
    6: ('Miriam Lantz', ''), 7: ('Nadia Rinaldi', ''), 8: ('Agnese Lodi', ''),
    9: ('Irene Krenn', 'L’amministratrice'), 10: ('Livia Valenti', 'La giudice'),
}
# Page offsets into the approved solution. Each group starts with the two sets of clues readers need to compare.
chains = {
  2: [(20, 20, 'M1–M4 ed E1–E4 · Testimonianze, ordine e orari delle prove'), (21, 22, 'M5–M7 ed E5–E8 · Tagliandi, cifre delle fascette e posizione dei reperti'), (23, 25, 'M8–M12 ed E9–E10 · Identità dei riscontri, collegamenti e tempi minimi')],
  3: [(20, 21, 'M1–M4 ed E1–E3 · Scene osservate, riflesso e orientamento della carrozza'), (22, 23, 'M5–M7 ed E4–E7 · Ordini possibili del registro e riscontri d’archivio'), (24, 25, 'M8–M9 ed E8–E9 · Finestra dell’impronta e tracce delle calzature')],
  4: [(20, 21, 'M1–M4 ed E1–E3 · Tagli del supporto e confronto delle tavole'), (22, 23, 'M5–M8 ed E4–E6 · Regole del deposito, strati dei timbri e validità dell’uscita'), (24, 26, 'M9–M12, E7–E9 e F3–F4 · Zone libere, timbri e uso unico delle buste')],
  5: [(20, 21, 'M1–M4 ed E1–E4 · Frammenti, ordine dei lasciti e ricevuta di consegna'), (22, 23, 'M5–M8 ed E5–E8 · Firme, depositi e clausole del contratto'), (24, 27, 'M9–M12, E9–E12 e F1–F4 · Testo, larghezze e parole di fine riga')],
  6: [(20, 21, 'M1–M2 ed E1–E2 · Prime due esposizioni e verifica sulla terza lastra'), (22, 22, 'M4–M6 ed E4–E5 · Bande, luminosità relativa e osservazione anteriore'), (23, 24, 'M7–M9 ed E7–E10 · Allineamento e ingrandimento dell’ombra')],
  7: [(20, 20, 'M1–M2 ed E1–E3 · Contatori, differenze e capienza dei lotti'), (21, 22, 'M3–M5 ed E4 · Offerte valide, combinazioni e verbale dell’asta'), (23, 24, 'M6–M7, E5–E8 e F4 · Volumi della miscela, zuccheri e cloruri')],
  8: [(20, 21, 'M1–M3 ed E1–E3 · Sagome frontali, laterali e posti vuoti'), (22, 23, 'M4–M6 ed E4–E6 · Prove di consegna, compensazione e restituzione'), (24, 25, 'M7–M9, E7–E10 e F1–F4 · Scambi nelle due sezioni e percorso della capsula')],
  9: [(20, 21, 'M1–M3 ed E1–E3 · Rapporto di trasmissione e verso d’uscita'), (22, 23, 'M4–M6 ed E4–E6 · Intervalli delle note e distanze fra gli attacchi'), (24, 25, 'M7–M9, E7–E10 e F1–F4 · Guide superiore e inferiore, con lo stesso spostamento')],
  10: [(20, 21, 'M1–M3 ed E1–E3 · Frecce del registro P e del microfilm V'), (22, 23, 'M4–M7 ed E4–E5 · Requisiti delle regole ed esiti certificati'), (24, 25, 'M8–M10 ed E6–E9 · Pieghe delle due strisce, ricevuta e contrassegni')],
}
footer = re.compile(r'^\s*(?:PDF \d+|APPENDICE\s*[· ]\s*\d+|RISERVATO · Aiuti e soluzione|SOLUZIONE · CASO \d+|EPILOGO · CASO \d+|ALIBI PER DUE · Caso \d+|Fine (?:del )?Caso \d+|FINE DEL CASO \d+|Riservato · non consultare durante il gioco|AIUTI · Solo|Aiuti progressivi · Copri|Torna alla pagina indicata)', re.I)
level = re.compile(r'^\s*(?:AIUTO\s*)?([123])\s*·\s*([A-Za-zÀ-ÿ].+?)\s*$')

# Artwork is described by the prose and tables. Remove standalone diagram labels from the text representation.
artwork = {
 (2, 21): ('241', 'Punto nero ='),
 (3, 21): ('FINESTRINO', 'M1: la scarpa'),
 (4, 24): ('Tasche', 'Cartellina '),
 (6, 21): ('10', 'Se avessimo'),
 (9, 21): ('A ', 'Movimento '),
 (10, 21): ('P ', 'Nessuna freccia'),
}

def clean(s):
 return s.replace('\x00', '→').replace('\u00ad','').strip()

def layout(page):
 return page.extract_text(extraction_mode='layout').replace('\x00','→').splitlines()

def epilogue(page, title, subtitle):
 lines = layout(page)
 start = next(i for i,line in enumerate(lines) if line.strip() == subtitle) + 1
 body = []
 for line in lines[start:]:
  if footer.match(line) or line.strip() == 'FINE':
   break
  body.append(line.strip())
 return [clean(' '.join(p.split())) for p in re.split(r'\n\s*\n','\n'.join(body)) if p.strip()]

def solution_blocks(page, case, number, subtitle):
 lines = layout(page)
 start = next(i for i,line in enumerate(lines) if line.strip() == subtitle) + 1
 lines = [line.strip() for line in lines[start:] if not footer.match(line)]
 if (case,number) in artwork:
  a,b = artwork[(case,number)]
  stop = next((i for i,line in enumerate(lines) if line.startswith(b)),None)
  begin = next((i for i,line in enumerate(lines[:stop]) if line.startswith(a)),None)
  if begin is not None and stop is not None:
   del lines[begin:stop]
 blocks = []
 text = []
 table = []
 def flush_text():
  if text:
   blocks.append(' '.join(text)); text.clear()
 def flush_table():
  if table:
   blocks.append({'rows':table.copy()}); table.clear()
 for line in lines:
  if not line:
   flush_text(); continue
  cells = re.split(r' {3,}', line)
  if len(cells) > 1:
   flush_text()
   if table and len(cells) != len(table[0]): flush_table()
   table.append(cells)
  else:
   flush_table(); text.append(line)
 flush_text(); flush_table()
 return blocks

def write(path, data):
 path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

for case in range(1,11):
 id = f'{case:02}'
 pdf = PdfReader(next(source.glob(f'*_{id}_Versione_finale_Playtest.pdf')))
 raw = [[clean(line) for line in p.extract_text().splitlines() if clean(line)] for p in pdf.pages]
 pub_path = output / f'{id}.public.json'
 sec_path = output / f'{id}.secret.json'
 public = json.loads(pub_path.read_text(encoding='utf-8'))
 secret = json.loads(sec_path.read_text(encoding='utf-8'))
 title = raw[0][3] if raw[0][2] == id else re.sub(r'^\d+\s+','',raw[0][2])
 setting = raw[0][4] if raw[0][2] == id else raw[0][3]
 public.update(title=title,setting=setting)
 public.pop('printedQrPage',None)
 for i in range(6):
  role = ('mara','elias')[i%2]
  investigation = i//2+1
  topic = raw[4+i][2]
  printed = starts[case] + 4 + i
  page_text = kdp.pages[printed-1].extract_text()
  assert topic in page_text and re.search(r'(?<!\d)' + str(printed) + r'\s*\n', page_text + '\n'), (case,printed,topic,page_text[:170],page_text[-50:])
  codes = list(dict.fromkeys(re.findall(rf'\b[{role[0].upper()}F]\d+\b', ' '.join(raw[4+i][3:]))))
  if case==6 and i==3: codes=['E4','E5']
  hint_lines = layout(pdf.pages[12+i])
  markers = [j for j,line in enumerate(hint_lines) if level.match(line)]
  assert [int(level.match(hint_lines[j])[1]) for j in markers] == [1,2,3], (id,i,markers)
  end = next((j for j in range(markers[-1]+1,len(hint_lines)) if footer.match(hint_lines[j])),len(hint_lines))
  hints = [clean(' '.join(' '.join(hint_lines[a+1:b]).split())) for a,b in zip(markers,markers[1:]+[end])]
  assert all(hints) and not any('pagina indicata' in hint.lower() for hint in hints)
  public['hints'][role][f'phase{investigation}'] = [{'id':f'{role[0]}_i{investigation}','investigation':investigation,'topic':topic,'printedPage':printed,'clues':', '.join(codes),'levels':hints}]
  assert codes, (case,i,topic)
 ep_title = raw[-1][2]
 ep_title = ep_title.removeprefix('Epilogo · ')
 ep_subtitle = raw[-1][3]
 secret['epilogue'].update(title=ep_title,paragraphs=epilogue(pdf.pages[-1],raw[-1][2],ep_subtitle))
 if case != 1:
  lines = layout(pdf.pages[0]); start = next(i for i,line in enumerate(lines) if line.strip() == setting)
  intro = [clean(' '.join(x.split())) for x in re.split(r'\n\s*\n','\n'.join(lines[start+1:])) if x.strip()]
  public['introParagraphs'] = [intro[0]]
  secret = {'caseId':id,'culprit':{'name':culprits[case][0],'role':culprits[case][1]},'epilogue':secret['epilogue']}
  secret['steps'] = []
  last = 19
  for phase,(first,last,clues) in enumerate(chains[case],1):
   secret['steps'].append({'title':f'Indagine {phase}','clues':clues,'sections':[]})
   for number in range(first,last+1):
    p = raw[number-1]; subtitle=p[3]
    blocks = solution_blocks(pdf.pages[number-1],case,number,subtitle)
    secret['steps'][-1]['sections'].append({'title':p[2],'blocks':blocks})
  secret['steps'].append({'title':'Movente, ricostruzione e false piste','sections':[]})
  for number in range(last+1,len(pdf.pages)):
   p=raw[number-1]; blocks=solution_blocks(pdf.pages[number-1],case,number,p[3]); secret['steps'][-1]['sections'].append({'title':p[2],'blocks':blocks})
  if case==7:
   secret['steps'][-1]['sections'][-2]['blocks'] = [p for p in secret['steps'][-1]['sections'][-2]['blocks'] if p != 'Nadia Rinaldi']
 write(pub_path,public)
 write(sec_path,secret)

