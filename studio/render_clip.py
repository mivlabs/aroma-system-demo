import os,bpy as b
sc=b.context.scene
sc.render.resolution_x=720;sc.render.resolution_y=720
sc.cycles.samples=25
sc.frame_step=2
sc.render.filepath=os.path.join(os.path.dirname(__file__),'final_render','pass_')
b.ops.render.render(animation=True)
