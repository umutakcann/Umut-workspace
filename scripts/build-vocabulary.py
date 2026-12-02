import csv,json,re,hashlib,pathlib
import argparse
parser=argparse.ArgumentParser();parser.add_argument('--input-dir',required=True);src=pathlib.Path(parser.parse_args().input_dir)
freq={line.rsplit(' ',1)[0]:i for i,line in enumerate((src/'frequency.txt').read_text().splitlines())}
seen=set();rows=[]
for r in csv.DictReader(open(src/'words.csv')):
 w=r['Word'].strip().lower()
 if w in seen or not re.fullmatch(r'[a-z]+(?:-[a-z]+)?',w) or not r['Turkish Translation'].strip() or w not in freq:continue
 seen.add(w);rows.append(r)
for w,tr,ex in [('a','bir (belirsiz tanımlık)','I have a dog.'),('an','bir (ünlü ses öncesi)','She ate an apple.'),('can','-ebilmek; yapabilmek','I can swim.'),('am','-im (I ile be fiili)','I am ready.'),('is','-dır (he/she/it ile be fiili)','She is here.'),('are','-dır (you/we/they ile be fiili)','We are ready.')]:
 if w not in seen:
  rows.append({'Word':w,'Turkish Translation':tr,'Example Sentence':ex,'Part of Speech':'function word','Collocations':''})
rows.sort(key=lambda r:freq[r['Word'].strip().lower()]);rows=rows[:2000]
assert len(rows)==2000
out=[]
for i,r in enumerate(rows):
 w=r['Word'].strip().lower();example=r['Example Sentence'].strip()
 out.append({'id':'w-'+w,'en':w,'tr':r['Turkish Translation'].strip(),'example':example,'pos':r['Part of Speech'],'chunks':[x.strip() for x in r['Collocations'].split(',') if x.strip() and x.strip().lower()!='none'],'pack':i//100+1,'kind':'word'})
overrides=json.loads(pathlib.Path('scripts/vocabulary-overrides.json').read_text())
for r in out:
 if r['en'] in overrides:r['tr'],r['example']=overrides[r['en']]
pathlib.Path('dist/vocabulary-data.js').write_text('export const vocabulary = '+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
pathlib.Path('dist/licenses/vocabulary-MIT.txt').write_bytes((src/'LICENSE').read_bytes())
print('Words:',len(out),'Unique:',len({r['en'] for r in out}),'Cloze:',sum(bool(re.search(r'\b'+re.escape(r['en'])+r'\b',r['example'],re.I)) for r in out))
for r in out[:70]:print(r['en']+' = '+r['tr']+' | '+r['example'])
