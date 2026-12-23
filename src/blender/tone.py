# Запечённый свет → картинки для движка: убрать шум, цветокоррекция. python src/blender/tone.py
import bpy,os
sc=bpy.context.scene; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'; sc.view_settings.exposure=float(os.environ.get('EXP','.3'))
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=93
for k in ('shell','furn','props'):
    i=bpy.data.images.load(os.path.abspath(f'out/bake_{k}.exr')); i.colorspace_settings.name='Linear Rec.709'
    i.save_render(os.path.abspath(f'public/sosedka/3d/{k}.jpg'),scene=sc); print('OK',k,i.size[:])
