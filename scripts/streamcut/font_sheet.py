"""Лист шрифтов для субтитров (30.12): номер, название, фраза в нашем виде. python3 font_sheet.py папка_шрифтов куда"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D, OUT = sys.argv[1:3]
F = [('Unbounded', 'Unbounded', {'wght': 800}), ('Roboto Flex широкий', 'RobotoFlex', {'wght': 900, 'wdth': 151}), ('Dela Gothic One', 'DelaGothicOne-Regular', 0), ('Rubik Mono One', 'RubikMonoOne-Regular', 0), ('Stalinist One', 'StalinistOne-Regular', 0), ('Geologica', 'Geologica', {'wght': 800}), ('Montserrat', 'Montserrat', {'wght': 800}), ('Montserrat наклонный', 'Montserrat-Italic', {'wght': 800}),
     ('Montserrat Alternates', 'MontserratAlternates-Bold', 0), ('Wix Madefor', 'WixMadeforDisplay', {'wght': 800}), ('Rubik', 'Rubik', {'wght': 700}), ('Rubik наклонный', 'Rubik-Italic', {'wght': 800}), ('Nunito', 'Nunito', {'wght': 900}), ('Comfortaa', 'Comfortaa', {'wght': 700}), ('Onest', 'Onest', {'wght': 800}), ('Manrope', 'Manrope', {'wght': 800}),
     ('Russo One', 'RussoOne-Regular', 0), ('Exo 2', 'Exo2', {'wght': 800}), ('Exo 2 наклонный', 'Exo2-Italic', {'wght': 800}), ('Tektur', 'Tektur', {'wght': 800, 'wdth': 100}), ('Play', 'Play-Bold', 0), ('Jura', 'Jura', {'wght': 700}), ('Kelly Slab', 'KellySlab-Regular', 0), ('Press Start 2P', 'PressStart2P-Regular', 0),
     ('Raleway', 'Raleway', {'wght': 900}), ('Roboto Condensed', 'RobotoCondensed', {'wght': 800}), ('Sofia Extra Condensed', 'SofiaSansExtraCondensed', {'wght': 800}), ('Alumni Sans', 'AlumniSans', {'wght': 800}), ('Playfair Display', 'PlayfairDisplay', {'wght': 800}), ('Yeseva One', 'YesevaOne-Regular', 0), ('Lobster', 'Lobster-Regular', 0), ('Caveat', 'Caveat', {'wght': 700})]
def font(name, ax, px):
    f = ImageFont.truetype(f'{D}/{name}.ttf', px)
    if ax: f.set_variation_by_axes([ax.get({'Weight': 'wght', 'Width': 'wdth'}.get(a['name'].decode() if isinstance(a['name'], bytes) else a['name'], ''), a['default']) for a in f.get_variation_axes()])
    return f
if __name__ == '__main__':
    lab = font('Rubik', {'wght': 500}, 26); num = font('Rubik', {'wght': 800}, 46); T = ['Не переживай, бро', 'всё ещё впереди']; low = {'Caveat', 'Lobster-Regular'}
    for p in range(0, len(F), 16):
        G = F[p:p + 16]; W, H = 1240, 8 * 200 + 20; im = Image.new('RGB', (W, H), (22, 22, 27)); gl = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); g = ImageDraw.Draw(gl); job = []
        for i, (n, f, ax) in enumerate(G):
            x, y = 24 + (i % 2) * 610, 16 + i // 2 * 200; d.rounded_rectangle((x - 8, y, x + 584, y + 186), 18, fill=(38, 38, 46)); px = 60
            t = T if f in low else [q.upper() for q in T]
            while max(font(f, ax, px).getlength(q) for q in t) > 545: px -= 1
            ff = font(f, ax, px); b = ff.getbbox('Н'); lh = max(46, (b[3] - b[1]) * 1.55); d.text((x + 10, y + 6), str(p + i + 1), font=num, fill='white'); d.text((x + 86, y + 22), n, font=lab, fill=(165, 165, 178))
            for k, q in enumerate(t): job.append((x + 12, y + 112 + k * lh, q, ff, (245, 75, 200) if k == 0 else (248, 249, 252)))
        for x, y, q, ff, c in job: g.text((x, y), q, font=ff, fill=c, anchor='ls')
        im = Image.fromarray(np.clip(np.asarray(im, float) + np.asarray(gl.filter(ImageFilter.GaussianBlur(9)), float) * .55, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
        for x, y, q, ff, c in job: d.text((x, y), q, font=ff, fill=c, anchor='ls')
        im.save(f'{OUT}/shrifty_{p // 16 + 1}.jpg', quality=93)
