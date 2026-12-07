"""Renders course-library content (content_*.py) to PDFs with headless Chrome.
Each course module exposes COURSE = {slug,name,units:[{n,title,weight,slides,mcq,frq}]}.
Usage: python3 scripts/library/render.py   (from repo root)
"""
import html, json, os, subprocess, sys, importlib
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'materials', 'library')
sys.path.insert(0, os.path.dirname(__file__))

NAVY, GOLD = '#1B2A4A', '#C9A84C'
E = lambda s: html.escape(s, quote=False)

def css(landscape):
    size = '13.333in 7.5in' if landscape else '8.5in 11in'
    return f"""
@page {{ size: {size}; margin: 0 }}
* {{ box-sizing: border-box }}
body {{ margin:0; font-family:'Helvetica Neue',Arial,sans-serif; color:#0f172a }}
.slide {{ width:13.333in; height:7.5in; padding:.55in .8in; page-break-after:always; position:relative; overflow:hidden; background:#fff }}
.slide.cover {{ background:{NAVY}; color:#fff; display:flex; flex-direction:column; justify-content:center }}
.kicker {{ font-size:13px; font-weight:800; letter-spacing:.18em; text-transform:uppercase; color:{GOLD} }}
.cover h1 {{ font-size:46px; margin:.15in 0 .1in; line-height:1.1 }}
.cover p {{ font-size:18px; color:#cbd5e1; max-width:8in; line-height:1.5 }}
.slide h2 {{ font-size:30px; color:{NAVY}; margin:0 0 .22in; padding-bottom:.12in; border-bottom:3px solid {GOLD} }}
.slide ul {{ margin:0; padding-left:.28in; font-size:19px; line-height:1.5 }}
.slide li {{ margin-bottom:.1in }}
.ex {{ margin-top:.2in; background:#f8fafc; border-left:5px solid {GOLD}; padding:.14in .22in; font-size:17px; line-height:1.5 }}
.ex b {{ color:{NAVY} }}
.foot {{ position:absolute; bottom:.25in; left:.8in; right:.8in; display:flex; justify-content:space-between; font-size:11px; color:#94a3b8 }}
.doc {{ padding:.6in .7in; font-size:13.5px; line-height:1.5 }}
.doc h1 {{ color:{NAVY}; font-size:26px; margin:0 0 4px }}
.doc .sub {{ color:#64748b; margin-bottom:14px }}
.doc h3 {{ color:{NAVY}; border-bottom:2px solid {GOLD}; padding-bottom:3px; margin:20px 0 8px; font-size:16px }}
.q {{ margin:0 0 14px; page-break-inside:avoid }}
.ch {{ margin-left:22px }}
.key {{ page-break-before:always }}
"""

def run_chrome(html_path, pdf_path):
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--no-pdf-header-footer',
                    f'--print-to-pdf={pdf_path}', 'file://' + html_path],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)

def deck_html(course, u):
    s = [f"""<div class="slide cover"><div class="kicker">{E(course['name'])} · Unit {u['n']}</div>
<h1>{E(u['title'])}</h1><p>{E(u.get('blurb',''))}</p>
<p style="margin-top:.3in;font-size:14px;color:{GOLD}">Exam weight: {E(u['weight'])} · Northstar Academic Prep</p></div>"""]
    for i, sl in enumerate(u['slides'], 1):
        bullets = ''.join(f'<li>{E(b)}</li>' for b in sl['bullets'])
        ex = f'<div class="ex">{E(sl["ex"])}</div>' if sl.get('ex') else ''
        ex = ex.replace('Example:', '<b>Example:</b>', 1).replace('Tip:', '<b>Tip:</b>', 1).replace('Watch out:', '<b>Watch out:</b>', 1)
        s.append(f'<div class="slide"><h2>{E(sl["title"])}</h2><ul>{bullets}</ul>{ex}'
                 f'<div class="foot"><span>Northstar Academic Prep · {E(course["name"])} Unit {u["n"]}</span><span>{i}</span></div></div>')
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css(True)}</style></head><body>{"".join(s)}</body></html>'

def practice_html(course, u):
    L = 'ABCDE'
    mcq = ''
    for i, (q, ch, ans, why) in enumerate(u['mcq'], 1):
        mcq += f'<div class="q"><b>{i}.</b> {E(q)}' + ''.join(f'<div class="ch">({L[j]}) {E(c)}</div>' for j, c in enumerate(ch)) + '</div>'
    frq = ''
    for i, (q, parts, sol) in enumerate(u['frq'], 1):
        frq += f'<div class="q"><b>{i}.</b> {E(q)}' + ''.join(f'<div class="ch">{E(p)}</div>' for p in parts) + '</div>'
    key = '<h3>Answers: Multiple Choice</h3>' + ''.join(
        f'<div class="q"><b>{i}. ({L[ord(ans)-65]})</b> {E(why)}</div>' for i, (q, ch, ans, why) in enumerate(u['mcq'], 1))
    key += '<h3>Answers: Free Response</h3>' + ''.join(
        f'<div class="q"><b>{i}.</b><br>' + '<br>'.join(E(x) for x in sol) + '</div>' for i, (q, parts, sol) in enumerate(u['frq'], 1))
    body = (f'<div class="doc"><div class="kicker">{E(course["name"])} · Unit {u["n"]} practice</div><h1>{E(u["title"])}</h1>'
            f'<div class="sub">Work these on paper first, then check the answer pages at the end. Show your reasoning like you would on the AP exam. Northstar Academic Prep.</div>'
            f'<h3>Multiple Choice</h3>{mcq}<h3>Free Response</h3>{frq}</div><div class="doc key">{key}</div>')
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{css(False)}</style></head><body>{body}</body></html>'

def main():
    mods = sys.argv[1:] or ['content_calc_ab', 'content_precalc']
    manifest_path = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {'courses': []}
    for m in mods:
        course = importlib.import_module(m).COURSE
        d = os.path.join(OUT, course['slug']); os.makedirs(d, exist_ok=True)
        entry = {'slug': course['slug'], 'name': course['name'], 'match': course['match'], 'exclude': course.get('exclude', []), 'units': []}
        for u in course['units']:
            for kind, fn in (('overview', deck_html), ('practice', practice_html)):
                hp = f"/tmp/{course['slug']}-u{u['n']}-{kind}.html"
                open(hp, 'w', encoding='utf-8').write(fn(course, u))
                pdf = os.path.join(d, f"unit{u['n']}-{kind}.pdf")
                run_chrome(hp, pdf)
            entry['units'].append({'n': u['n'], 'title': u['title'],
                                   'overview': f"/materials/library/{course['slug']}/unit{u['n']}-overview.pdf",
                                   'practice': f"/materials/library/{course['slug']}/unit{u['n']}-practice.pdf"})
            print('built', course['slug'], 'unit', u['n'])
        manifest['courses'] = [c for c in manifest['courses'] if c['slug'] != course['slug']] + [entry]
    os.makedirs(OUT, exist_ok=True)
    json.dump(manifest, open(manifest_path, 'w'), indent=1)

if __name__ == '__main__':
    main()
