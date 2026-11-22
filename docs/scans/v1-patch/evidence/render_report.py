from pathlib import Path
from pypdf import PdfReader
import pypdfium2 as pdfium
root=Path('docs/scans/v1-patch')
pdf=next(root.glob('*.pdf'));reader=PdfReader(pdf)
qa=root/'evidence/rendered';qa.mkdir(exist_ok=True)
doc=pdfium.PdfDocument(str(pdf))
print('PAGES',len(reader.pages))
for i,page in enumerate(reader.pages):
 text=page.extract_text() or ''
 print(i+1,len(text),text[:90].replace('\n',' | '))
 doc[i].render(scale=1.3).to_pil().save(qa/f'page-{i+1:02}.png')
(qa/'extracted.txt').write_text('\n\n'.join(p.extract_text() or '' for p in reader.pages),encoding='utf8')
