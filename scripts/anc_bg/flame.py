# Пламя костра: 72+14 кадров на чёрном (петля склеивается потом). python flame.py outdir start step
import bpy, sys, os, math, random, textwrap
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.py')).read()
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection
class V: x = y = 0
FIRE, fz, FLAME = V, 0, True
i = src.index('def nodes(m)'); exec(src[i:src.index('\n', i)]) if src[i - 1] == '\n' else exec(src[i:src.index('\n', i)].strip())
a = src.rindex('\n', 0, src.index('primitive_cube_add')) + 1; b = src.index('def light(kind'); exec(textwrap.dedent(src[a:b]))
nz.noise_dimensions = '4D'; mp.inputs['Scale'].default_value = (4.4, 4.4, 1.9)
cam = bpy.data.cameras.new('c'); o_ = bpy.data.objects.new('c', cam); C.objects.link(o_); S.camera = o_; cam.type = 'ORTHO'; cam.ortho_scale = 1.3; o_.location = (0, -4, .64); o_.rotation_euler = (math.pi / 2, 0, 0)
S.world = bpy.data.worlds.new('w'); S.render.engine = 'CYCLES'; S.cycles.samples = 4; S.cycles.use_denoising = True; S.cycles.volume_biased = True; S.cycles.volume_step_rate = 4; S.cycles.volume_max_steps = 64; S.cycles.max_bounces = 0; S.cycles.volume_bounces = 0
S.render.resolution_x, S.render.resolution_y = 252, 384; S.view_settings.view_transform = 'AgX'; S.view_settings.exposure = .9; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGB'; S.render.threads_mode = 'FIXED'; S.render.threads = 2
os.makedirs(sys.argv[1], exist_ok=True)
for i in range(int(sys.argv[2]), 86, int(sys.argv[3])):
    mp.inputs['Location'].default_value = (4, 1, 2 - i * .062); nz.inputs['W'].default_value = i * .035; S.render.filepath = f'{sys.argv[1]}/r{i:03d}.png'; bpy.ops.render.render(write_still=True)
