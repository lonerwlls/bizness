# Звук пробы камеры: python3 scripts/kam_sound.py → out/ig/kam.wav (инструменты берёт из iglu_sound.py)
import re
src = open('scripts/iglu_sound.py').read(); exec(src[:src.index('wind(0, 2.9')].replace('D = 48000, 88.9', 'D = 48000, 19.0'))
SP = 'public/anc/maske/snd/'
wind(0, 7.9, -25, 5, fi=.8, fo=.25); bed(G, 0, 7.8, -31, 8, 90, 6000, fi=.8, fo=.3); bed(G, 4.0, 5.4, -22, 26, 150, 9000, fi=.5, fo=.6); bed(G, 6.0, 7.75, -21, 30, 150, 9000, fi=.6, fo=.2)
st = 0.65
for i in range(4):
    t = (i + .75) / 1.15
    if t < 3.2: hit(ST, t, -13 - (i % 2), i, .32)
hit(ST, 3.3, -14, 5, .32)
for t in (1.0, 2.2, 3.1): hit(P + 'sticks.mp3', t, -30, int(t), .08, 1500)
bed(P + 'fire_small.mp3', 0, 7.7, -38, 2, 80, 9000)
hit(SW, 4.7, -16, 1, .5, 120, 7000); hit(SW, 6.45, -14, 3, .5, 120, 7000); hit(SW, 7.6, -10, 2, .4, 120, 7000)
# глаз: почти тишина, сердце, вдох; треск снега
for t in (7.95, 8.28, 9.0, 9.24): hit(BD, t, -12, 0, .25, None, 300)
bed(B + 'breath.mp3', 7.95, 9.0, -27, 2, 150, 9000)
bed(F + 'lake_ice.mp3', 8.45, 10.0, -36, 12, 200, 12000, fi=.01, fo=.3); hit(ICE, 8.5, -8, 0, .6); hit(BR, 9.55, -7, 0, .8); hit(ICE, 9.7, -9, 2, .5)
# провал: рывок → всё стихло, только дыхание → нарастает
bed(G, 9.7, 10.9, -18, 30, 100, 9000, fi=.1, fo=.7); hit(BR, 10.05, -9, 1, .7)
wind(10.4, 12.5, -44, 44, fi=.5); bed(B + 'breath.mp3', 10.75, 12.4, -23, 5, 150, 9000, fo=.4)
for t in (11.0, 11.3, 11.95, 12.25): hit(BD, t, -14, 0, .25, None, 300)
for t, i in ((11.45, 3), (12.0, 6)): hit(ICE, t, -24, i, .3, 1200)
bed(G, 12.1, 13.1, -15, 12, 100, 10000, fi=.95, fo=.01)
# удар после пустоты вспышки
hit(BD, 13.36, -1.5, 1, 1.2, None, 5000); hit(BD, 13.37, -3, 0, .9, None, 500); hit(BR, 13.4, -10, 2, .6)
for i in range(9): hit(ST, 13.7 + i * .11, -21 - i, i, .15)
wind(13.6, 19, -40, 24, fi=.6, fo=.8); bed(P + 'fire_small.mp3', 14.6, 19, -31, 8, 80, 9000, fi=1.5, fo=.8)
bed(B + 'breath.mp3', 14.3, 16.2, -30, 8, 150, 9000)
for i, t in enumerate((15.6, 16.5, 17.4, 18.3)): hit(ST, t, -20, i, .3)
bed(M + 'Lightless_Dawn.mp3', 0, 7.9, -29, 20, fi=1.0, fo=.3); bed(M + 'Floating_Cities.mp3', 14.4, 19, -27, 8, fi=1.6, fo=.9)
wavfile.write('out/ig/kam.wav', SR, (np.tanh(mix * .9) * .95).astype(np.float32)); print('пик', 20 * np.log10(np.abs(mix).max()))
print([round(20 * np.log10(np.abs(mix[int(i * SR / 2):int((i + 1) * SR / 2)]).max() + 1e-9)) for i in range(38)])
