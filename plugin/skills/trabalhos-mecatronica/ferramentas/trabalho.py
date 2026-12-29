"""Trabalho da faculdade em Word, ja no padrao ABNT (capa, folha de rosto, sumario, margens, paginas numeradas).
  python trabalho.py novo trabalho.md                cria um texto-modelo para preencher
  python trabalho.py word trabalho.md trabalho.docx  monta o Word
No texto: "# Titulo" abre secao, "## Subtitulo", "- item", "> citacao longa", "![legenda](foto.png)" e **negrito**.
Os nomes da dupla vem da tabela Dados fixos do SKILL.md. Precisa de: pip install python-docx"""
import datetime, json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); T = dict(re.findall(r'^\| ([^|]+?) \| ([^|]+?) \|', open(os.path.join(AQUI, '..', 'SKILL.md'), encoding='utf-8').read(), re.M))
DADOS = dict(curso=T.get('Curso', '[preencher]'), autores=re.split(r' e |, ', T.get('Autores (dupla)', '[preencher]')), professora=T.get('Professora orientadora', '[preencher]'), cidade=T.get('Cidade', '[preencher]'), instituicao=T.get('Instituição', '[preencher]'), titulo='[preencher]')
MODELO = '''titulo: [preencher]
instituicao: [preencher]
disciplina:

# Introdução
O que é o assunto, por que importa e o que o trabalho vai mostrar.

# Desenvolvimento
## Primeiro ponto
Texto.

# Conclusão
O que foi aprendido.

# Referências
SOBRENOME, Nome. **Título**. Cidade: Editora, ano.
'''
def monta(md, saida):
    from docx import Document; from docx.shared import Pt, Cm, RGBColor; from docx.enum.text import WD_ALIGN_PARAGRAPH as AL, WD_BREAK as QB; from docx.enum.section import WD_SECTION; from docx.oxml import OxmlElement; from docx.oxml.ns import qn
    linhas = open(md, encoding='utf-8-sig').read().split('\n'); info = dict(DADOS); 
    while linhas and not linhas[0].startswith('#'):
        l = linhas.pop(0)
        if ':' in l: k, v = l.split(':', 1); info[k.strip().lower()] = v.strip()
    d = Document(); s = d.sections[0]; ano = str(datetime.date.today().year)
    def margem(s): s.page_width, s.page_height, s.top_margin, s.left_margin, s.bottom_margin, s.right_margin, s.header_distance = Cm(21), Cm(29.7), Cm(3), Cm(3), Cm(2), Cm(2), Cm(2)
    margem(s)
    for n in ('Normal', 'Heading 1', 'Heading 2', 'List Bullet'):
        e = d.styles[n]; e.font.name = 'Arial'; e.font.size = Pt(12); e.font.color.rgb = RGBColor(0, 0, 0); e.font.bold = n == 'Heading 1'; rf = e.element.get_or_add_rPr().get_or_add_rFonts()
        for a in list(rf.attrib): 
            if 'Theme' in a: del rf.attrib[a]
        for a in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'): rf.set(qn(a), 'Arial')
        e.paragraph_format.line_spacing = 1.5; e.paragraph_format.space_before = Pt(12 if 'Head' in n else 0); e.paragraph_format.space_after = Pt(12 if 'Head' in n else 0)
    def rico(p, t):
        for i, q in enumerate(re.split(r'\*\*(.+?)\*\*', t)):
            if q: p.add_run(q).bold = True if i % 2 else None
        return p
    def cen(t, b=False, esp=0): p = d.add_paragraph(); p.alignment = AL.CENTER; p.paragraph_format.space_before = Pt(esp); p.add_run(t).bold = b; return p
    def campo(p, c, txt=''):
        for tipo, v in (('begin', 0), ('i', c), ('separate', 0), ('t', txt), ('end', 0)):
            r = p.add_run()
            if tipo == 'i': x = OxmlElement('w:instrText'); x.set(qn('xml:space'), 'preserve'); x.text = v
            elif tipo == 't': r.text = v; continue
            else: x = OxmlElement('w:fldChar'); x.set(qn('w:fldCharType'), tipo)
            r._r.append(x)
    tit = info['titulo']; autores = info['autores'];
    cen(info['instituicao'].upper(), True); cen('CURSO DE ' + info['curso'].upper(), True); cen(autores[0].upper(), esp=110)
    for a in autores[1:]: cen(a.upper())
    cen(tit.upper(), True, 120); cen(info['cidade'].upper(), esp=315 - 18 * (len(tit) // 55)); cen(ano).add_run().add_break(QB.PAGE)
    cen(autores[0].upper())
    for a in autores[1:]: cen(a.upper())
    cen(tit.upper(), True, 170); p = d.add_paragraph(f'Trabalho apresentado ao curso de {info["curso"]}{", na disciplina de " + info["disciplina"] if info.get("disciplina") else ""}, como requisito parcial de avaliação, sob orientação da professora {info["professora"]}.'); p.paragraph_format.left_indent = Cm(8); p.paragraph_format.line_spacing = 1; p.paragraph_format.space_before = Pt(40); p.alignment = AL.JUSTIFY
    cen(info['cidade'].upper(), esp=315 - 18 * (len(tit) // 55)); cen(ano).add_run().add_break(QB.PAGE)
    # sumario: o Word preenche ao abrir; aqui ja vao os titulos para nao aparecer vazio
    cen('SUMÁRIO', True); titulos = []; n1 = n2 = 0
    for l in linhas:
        if l.startswith('# '): sem = re.match(r'refer|anexo|ap[êe]nd', l[2:].strip().lower()); n1 += not sem; n2 = 0; titulos.append((1, (l[2:].strip().upper() if sem else f'{n1} {l[2:].strip().upper()}')))
        elif l.startswith('## '): n2 += 1; titulos.append((2, f'{n1}.{n2} {l[3:].strip()}'))
    campo(d.add_paragraph(), 'TOC \\o "1-2" \\h \\z \\u', '\n'.join(t for _, t in titulos)); u = OxmlElement('w:updateFields'); u.set(qn('w:val'), 'true'); d.settings.element.append(u)
    s = d.add_section(WD_SECTION.NEW_PAGE); margem(s); s.header.is_linked_to_previous = False; p = s.header.paragraphs[0]; p.alignment = AL.RIGHT; campo(p, 'PAGE', '4')
    it = iter(titulos); fig = 0; ref = False; primeira = True; par = []
    def fecha():
        if not par: return
        p = rico(d.add_paragraph(), ' '.join(par)); par.clear()
        if ref: p.paragraph_format.line_spacing = 1; p.paragraph_format.space_after = Pt(12); p.alignment = AL.LEFT
        else: p.paragraph_format.first_line_indent = Cm(1.25); p.alignment = AL.JUSTIFY
    for l in linhas + ['']:
        l = l.rstrip(); m = re.match(r'!\[(.*?)\]\((.+?)\)', l)
        if l.startswith('#'):
            fecha(); n, t = next(it); ref = 'REFER' in t[:8]; h = d.add_heading(t, n); h.paragraph_format.page_break_before = n == 1 and not primeira; primeira = False; h.alignment = AL.CENTER if ref else AL.LEFT
        elif m:
            fecha(); fig += 1; p = cen(f'Figura {fig} – {m[1]}', True); p.paragraph_format.keep_with_next = True; p = cen(''); p.add_run().add_picture(os.path.join(os.path.dirname(os.path.abspath(md)), m[2]), width=Cm(12))
        elif l.startswith('- '): fecha(); rico(d.add_paragraph(style='List Bullet'), l[2:])
        elif l.startswith('> '): fecha(); p = d.add_paragraph(); r = p.add_run(l[2:]); r.font.size = Pt(10); p.paragraph_format.left_indent = Cm(4); p.paragraph_format.line_spacing = 1; p.paragraph_format.space_after = Pt(12); p.alignment = AL.JUSTIFY
        elif not l or ref: 
            if l: par.append(l)
            fecha()
        else: par.append(l.strip())
    d.core_properties.title = tit; d.core_properties.author = ', '.join(autores); d.save(saida); txt = '\n'.join(linhas) + tit + info['instituicao']
    print('Pronto:', saida); falta = [n for n, ok in (('introdução', 'introdu' in txt.lower()), ('conclusão', 'conclus' in txt.lower()), ('referências', 'refer' in txt.lower())) if not ok]
    if falta: print('Falta a parte:', ', '.join(falta))
    if '[preencher]' in txt: print('Ainda tem [preencher] no trabalho.')
if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == 'novo':
        if os.path.exists(a[1]): sys.exit('Esse arquivo ja existe.')
        open(a[1], 'w', encoding='utf-8').write(MODELO); print('Criado:', a[1])
    elif len(a) == 3 and a[0] == 'word': monta(a[1], a[2])
    else: print(__doc__)
