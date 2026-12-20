"""Build a small set of embossed brass letter outlines from the bundled OFL font."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import json

class Mould(BasePen):
    def __init__(self, glyphs):
        super().__init__(glyphs)
        self.ops = []

    def add(self, op, *pts):
        self.ops.append([op, *(round(f) for p in pts for f in p)])

    def _moveTo(self, p):
        self.add('M', p)

    def _lineTo(self, p):
        self.add('L', p)

    def _curveToOne(self, a, b, c):
        self.add('C', a, b, c)

    def _qCurveToOne(self, a, b):
        self.add('Q', a, b)

    def _closePath(self):
        self.add('Z')

root=Path(__file__).resolve().parent.parent
def export(font,name):
    glyphs=font.getGlyphSet()
    out={}
    for char in "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 &.-+'/É":
        key=font.getBestCmap().get(ord(char))
        if key is None: continue
        pen=Mould(glyphs)
        glyphs[key].draw(pen)
        out[char]=[glyphs[key].width, pen.ops]
    (root/f'src/world/{name}.json').write_text(json.dumps(out, separators=(',', ':')))
    print(len(out), 'letter moulds for',name)
export(TTFont(root/'public/type/barlow-condensed.woff2'),'signs')
import sys
if len(sys.argv)>1:
    from fontTools.varLib.instancer import instantiateVariableFont
    face=instantiateVariableFont(TTFont(sys.argv[1]),{"wght":675},inplace=True)
    export(face,'victorian')
    face.flavor="woff2"
    face.save(root/'public/type/cinzel.woff2')
