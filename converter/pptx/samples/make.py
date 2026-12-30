# The samples of this tool. Run it here: python3 make.py <folder with the files of Apache POI and Tika>. It needs python-pptx (MIT).
# No person and no office stands in them: the names that the real files keep about their authors are taken out.
import io, struct, sys, zipfile, zlib
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches
from lxml import etree

CORE = b'<?xml version="1.0" encoding="UTF-8"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"/>'


def clean(source, target):
    """Also in the files inside the file, as the sheet behind a chart."""
    with zipfile.ZipFile(source) as a, zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as b:
        for i in a.infolist():
            data = CORE if i.filename == 'docProps/core.xml' else a.read(i.filename)
            if i.filename.endswith(('.xlsx', '.docx', '.pptx')):
                inner = io.BytesIO()
                clean(io.BytesIO(data), inner)
                data = inner.getvalue()
            b.writestr(i.filename, data, zipfile.ZIP_DEFLATED)


def png(width, height, colours):
    """Dots in columns: each colour takes the same part of the width."""
    row = b'\0' + b''.join(bytes(colours[x * len(colours) // width]) for x in range(width))
    chunk = lambda name, data: struct.pack('>I', len(data)) + name + data + struct.pack('>I', zlib.crc32(name + data))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(row * height)) + chunk(b'IEND', b'')


def xml(text):
    return etree.fromstring('<x xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006">%s</x>' % text)[0]


def box(slide, left, top, *lines):
    shape = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(4), Inches(.5))
    shape.text_frame.text = '\n'.join(lines)
    return shape


def hard():
    deck = Presentation()
    title, bullets, empty = deck.slide_layouts[0], deck.slide_layouts[1], deck.slide_layouts[6]

    # the slide that the show has second is made first: its file is slide1.xml
    second = deck.slides.add_slide(bullets)
    second.shapes.title.text = 'What we do next'
    body = second.placeholders[1].text_frame
    body.text = 'Mend the roof'
    for level, words in [(1, 'Buy tiles'), (2, 'Red ones'), (0, 'Paint the door')]:
        p = body.add_paragraph()
        p.text, p.level = words, level
    second.notes_slide.notes_text_frame.text = 'Say nothing of the price.'

    first = deck.slides.add_slide(title)
    first.shapes.title.text = 'The house by the river\vand its garden'
    first.placeholders[1].text = 'A plan for one year'
    for kind, words, at in [('dt', '30 December 2026', .5), ('ftr', 'House committee', 3.5), ('sldNum', '7', 7)]:
        first.shapes._spTree.append(xml('<p:sp><p:nvSpPr><p:cNvPr id="%d" name="%s"/><p:cNvSpPr/><p:nvPr><p:ph type="%s" idx="%d"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="%d" y="6300000"/><a:ext cx="2000000" cy="300000"/></a:xfrm></p:spPr><p:txBody><a:bodyPr/><a:p><a:r><a:t>%s</a:t></a:r></a:p></p:txBody></p:sp>' % (90 + int(at * 2), kind, kind, 10 + int(at), Inches(at), words)))

    hidden = deck.slides.add_slide(bullets)
    hidden.shapes.title.text = 'Not to be shown'
    hidden.placeholders[1].text = 'The secret number is 4711'
    hidden._element.set('show', '0')

    # its title placeholder stays empty, as "Click to add title"
    mixed = deck.slides.add_slide(bullets)
    mixed.placeholders[1].text = ''
    low = box(mixed, .5, 5, 'This stands at the foot')
    box(mixed, 5, 1, 'Right of the top row')
    box(mixed, .5, 1.1, 'Left of the top row')
    outer = mixed.shapes.add_group_shape()
    inner = outer.shapes.add_group_shape()
    deep = inner.shapes.add_textbox(Inches(1), Inches(2), Inches(3), Inches(.5))
    deep.text_frame.text = 'In a group in a group'
    table = mixed.shapes.add_table(3, 3, Inches(.5), Inches(3), Inches(8), Inches(1.5)).table
    for y, row in enumerate([['Room', 'Work', 'Cost'], ['Kitchen and hall', '', '900'], ['Bath', 'Tiles', '']]):
        for x, words in enumerate(row):
            table.cell(y, x).text = words
    table.cell(1, 0).merge(table.cell(1, 1))

    words = box(mixed, .5, 6, '').text_frame.paragraphs[0]
    run = words.add_run(); run.text = 'Water H'
    run = words.add_run(); run.text = '2'; run.font._element.set('baseline', '-25000')
    run = words.add_run(); run.text = 'O, 40 m'
    run = words.add_run(); run.text = '2'; run.font._element.set('baseline', '30000')
    run = words.add_run(); run.text = ', see '
    run = words.add_run(); run.text = 'the page of the river'; run.hyperlink.address = 'https://example.org/river'
    run = words.add_run(); run.text = ' and '
    run = words.add_run(); run.text = 'a bad one'; run.hyperlink.address = 'javascript:alert(1)'
    number = box(mixed, 8, 7, '').text_frame.paragraphs[0]._p
    number.append(xml('<a:fld id="{B6F15528-21DE-4FAA-801E-634DDDAF4B2B}" type="slidenum"><a:t>4</a:t></a:fld>'))
    box(mixed, .5, 6.5, 'שלום עולם 2026', '日本語の文章と漢字').text_frame.paragraphs[0]._p.get_or_add_pPr().set('rtl', '1')

    # a new form and an old one of the same box: its words come one time
    once = '<p:sp><p:nvSpPr><p:cNvPr id="%d" name="t"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="457200" y="6900000"/><a:ext cx="3000000" cy="300000"/></a:xfrm></p:spPr><p:txBody><a:bodyPr/><a:p><a:r><a:t>Said one time</a:t></a:r></a:p></p:txBody></p:sp>'
    mixed.shapes._spTree.append(xml('<mc:AlternateContent><mc:Choice xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" Requires="a14">%s</mc:Choice><mc:Fallback>%s</mc:Fallback></mc:AlternateContent>' % (once % 70, once % 71)))

    pictures = deck.slides.add_slide(empty)
    stripes = png(300, 100, [(200, 0, 0), (0, 150, 0), (0, 0, 200)])
    pictures.shapes.add_picture(io.BytesIO(stripes), Inches(1), Inches(1), Inches(3))
    # only the green third is shown: the red and the blue were cut away
    cut = pictures.shapes.add_picture(io.BytesIO(stripes), Inches(5), Inches(1), Inches(1))
    cut.crop_left = cut.crop_right = 1 / 3
    cut._element.nvPicPr.cNvPr.set('descr', 'The green field')
    data = CategoryChartData()
    data.categories = ['Spring', 'Summer', 'Autumn']
    data.add_series('Apples', (3, 0, 12.5))
    data.add_series('Pears', (1.1 * 3, 4, None))
    chart = pictures.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(1), Inches(3), Inches(6), Inches(3), data).chart
    chart.has_title = True
    chart.chart_title.text_frame.text = 'Fruit of the garden'

    # the show has the title first, whatever the files are called
    ids = deck.slides._sldIdLst
    ids.insert(0, ids[1])
    deck.core_properties.title, deck.core_properties.author, deck.core_properties.last_modified_by = '', '', ''
    deck.save('hard.pptx')


for name in ['smartart-simple', 'bar-chart', 'with_japanese', 'SampleShow']:
    clean(f'{sys.argv[1]}/{name}.pptx', {'smartart-simple': 'diagram', 'bar-chart': 'chart', 'with_japanese': 'japanese', 'SampleShow': 'show'}[name] + '.pptx')
hard()
