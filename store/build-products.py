# -*- coding: utf-8 -*-
"""يقرأ products.json ويكتب products.js كنسخة احتياطية محلية للصفحة.
شغّله بعد أي تعديل في products.json:  python3 build-products.py"""
import json, io
d=json.load(open('products.json',encoding='utf-8'))
fx=float(d['meta']['fx']['egp'])
def esc(s): return s.replace("\\","\\\\").replace("'","\\'")
out=io.StringIO()
out.write("/* مولّد تلقائيًا من products.json — لا تعدّل هذا الملف، عدّل products.json ثم شغّل build-products.py */\n")
out.write("window.AWLAMY_META="+json.dumps(d['meta'],ensure_ascii=False)+";\n")
out.write("window.AWLAMY_CONFIG="+json.dumps(d['config'],ensure_ascii=False)+";\n")
out.write("window.AWLAMY_PRODUCTS=[\n")
rows=[]
for p in d['products']:
    usd=round(p['price']/fx,2)
    rows.append("  {slug:'%s', title:'%s', tag:'%s', cover:'%s', desc:'%s', was:%d, price:%d, usd:%.2f, fileId:'%s', links:{gumroad:'%s', paymob:'%s'}}" % (
        esc(p['slug']),esc(p['title']),esc(p['tag']),esc(p['cover']),esc(p['desc']),p['was'],p['price'],usd,esc(p.get('fileId','')),
        esc(p['links'].get('gumroad','')),esc(p['links'].get('paymob',''))))
out.write(",\n".join(rows)+"\n];\n")
open('products.js','w',encoding='utf-8').write(out.getvalue())
print('products.js rebuilt, fx',fx)
