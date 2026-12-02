#!/usr/bin/env python3
"""Build knowledge.json for Awlami Mind (local RAG, no model needed).
Usage: build_knowledge.py news.json [--pages DIR] [-o knowledge.json]
Input items follow news.json spec v1 (optional field "topics").
DIR may hold .txt/.md files: first line = title, second line = URL (optional), rest = body.
Output is additive and deterministic. Same normalize() exists in mind_rag.js: keep them identical."""
import json, re, sys, os, hashlib, datetime, argparse

AR_DIAC = re.compile(r'[\u0617-\u061A\u064B-\u0652\u0640]')
TOKEN = re.compile(r'[\u0621-\u064Aa-zA-Z0-9]+')
PREFIXES = ('وال', 'بال', 'كال', 'فال', 'لل', 'ال')
STOP = set('في من على الى إلى عن مع هذا هذه ذلك التي الذي ان أن إن كان كانت هو هي ما لا قد او أو ثم كل بعد قبل بين حتى عند هل لم لن'.split())

def norm_char(s):
    s = AR_DIAC.sub('', s)
    return (s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا')
             .replace('ى', 'ي').replace('ة', 'ه').lower())

def normalize(text):
    out = []
    for t in TOKEN.findall(norm_char(text)):
        for p in PREFIXES:
            if t.startswith(p) and len(t) - len(p) >= 3:
                t = t[len(p):]
                break
        if t.startswith('و') and len(t) >= 5:
            t = t[1:]
        if len(t) >= 2 and norm_char(t) not in STOP and t not in STOP:
            out.append(t)
    return out

def chunk_words(text, size=120):
    words = text.split()
    for i in range(0, max(len(words), 1), size):
        part = ' '.join(words[i:i + size]).strip()
        if part:
            yield part

def make_id(*parts):
    return hashlib.sha1('|'.join(parts).encode('utf-8')).hexdigest()[:12]

def from_news(path):
    d = json.load(open(path, encoding='utf-8'))
    for it in d.get('items', []):
        src = it.get('sources') or [{}]
        text = f"{it['title']}. {it['summary']}"
        yield {
            'id': it['id'], 'kind': 'news', 'title': it['title'], 'text': text,
            'url': src[0].get('url', ''), 'source': src[0].get('name', ''),
            'sources': [s.get('name', '') for s in src],
            'trust': it.get('trust', 'single'), 'section': it.get('section', ''),
            'topics': it.get('topics', []), 'time': it.get('time', ''),
        }

def from_pages(d):
    for fn in sorted(os.listdir(d)):
        if not fn.endswith(('.txt', '.md')):
            continue
        lines = open(os.path.join(d, fn), encoding='utf-8').read().split('\n')
        title = lines[0].strip('# ').strip()
        url = lines[1].strip() if len(lines) > 1 and lines[1].startswith('http') else ''
        body = '\n'.join(lines[2:] if url else lines[1:])
        for n, part in enumerate(chunk_words(body)):
            yield {'id': make_id(fn, str(n)), 'kind': 'page', 'title': title,
                   'text': part, 'url': url, 'source': 'أولامي', 'sources': ['أولامي'],
                   'trust': 'official', 'section': 'network', 'topics': [], 'time': ''}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('news')
    ap.add_argument('--pages')
    ap.add_argument('-o', default='knowledge.json')
    a = ap.parse_args()
    chunks = list(from_news(a.news))
    if a.pages:
        chunks += list(from_pages(a.pages))
    df = {}
    for c in chunks:
        c['t'] = normalize(c['title'] + ' ' + c['text'])
        for t in set(c['t']):
            df[t] = df.get(t, 0) + 1
    n = max(len(chunks), 1)
    avg = sum(len(c['t']) for c in chunks) / n
    out = {'version': 1, 'built': datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=2))).isoformat(timespec='seconds'),
           'n': len(chunks), 'avgdl': round(avg, 2), 'df': df, 'chunks': chunks}
    s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
    if len(s.encode('utf-8')) > 3_000_000:
        sys.exit('knowledge.json > 3MB: reduce items')
    open(a.o, 'w', encoding='utf-8').write(s)
    print(f'ok: {len(chunks)} chunks, {len(s.encode("utf-8"))//1024} KB')

if __name__ == '__main__':
    main()
