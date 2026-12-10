import bpy, sys
from mathutils import Vector
S=bpy.context.scene
a=bpy.data.objects['Armature']
names=[]
def walk(o):
 for c in o.children:
  if c.type=='MESH' and not c.name.startswith('apple-logo'):names.append(c)
  walk(c)
walk(a)
dg=bpy.context.evaluated_depsgraph_get()
targets={}
for n in ('FoldLeft','FoldRight','Hinge'):
 o=bpy.data.objects.new(n,None);S.collection.objects.link(o);targets[n]=o
mats={}
def mat(k):
 if k in mats:return mats[k]
 m=bpy.data.materials.new(k);m.use_nodes=True
 v=m.node_tree.nodes.get('Principled BSDF')
 if k.startswith('CAPTURE_'):
  v.inputs['Base Color'].default_value=(.016,.016,.016,1)
 else:
  colors={'apple-material':(.65,.62,.56,1),'apple-material-sides':(.45,.43,.39,1),'apple-material-sides-lighter':(.76,.73,.65,1),'apple-material-sides-darker':(.28,.27,.24,1),'glass':(.016,.019,.023,1),'black':(.003,.003,.003,1),'less-black':(.014,.013,.014,1),'screen':(.012,.012,.014,1)}
  v.inputs['Base Color'].default_value=colors.get(k,(.25,.25,.25,1))
  if 'sides' in k: v.inputs['Metallic'].default_value=.57;v.inputs['Roughness'].default_value=.30
  elif k=='glass': v.inputs['Roughness'].default_value=.14
  else:v.inputs['Roughness'].default_value=.42
 mats[k]=m;return m
# Target open 164.6 x 117.8 mm; rest geometry width .780 and height .556.
def coords(v):return (v.x*.1646/.780,(v.y+.1352144)*.0052/.024,(v.z-.278)*.1178/.556)
finished=list(targets.values())
for old in names:
 oe=old.evaluated_get(dg); em=oe.to_mesh()
 vs=[oe.matrix_world @ v.co for v in em.vertices]
 parent=old
 while parent.parent and parent.parent!=a: parent=parent.parent
 side='FoldLeft' if parent.name=='camera-side' else 'FoldRight' if parent.name=='right-side' else 'Hinge'
 pieces={'FoldLeft':[],'FoldRight':[]} if old.name=='screen-foldable' else {side:[]}
 cap='CAPTURE_INNER' if old.name=='screen-foldable' else 'CAPTURE_OUTER' if old.name=='screen' else None
 for q in em.polygons:
  ids=tuple(q.vertices)
  if old.name=='screen-foldable': part='FoldLeft' if sum(vs[i].x for i in ids)/len(ids)<0 else 'FoldRight'
  else:part=side
  k=em.materials[q.material_index].name
  pieces[part].append((ids,cap if cap and k=='screen' else k))
 for part,faces in pieces.items():
  if not faces:continue
  oldids=sorted({i for ids,k in faces for i in ids}); re={a:b for b,a in enumerate(oldids)}
  mesh=bpy.data.meshes.new(old.name+'_'+part)
  mesh.from_pydata([coords(vs[i]) for i in oldids],[],[[re[i] for i in ids] for ids,k in faces]);mesh.update()
  uv=mesh.uv_layers.new()
  colors=list(dict.fromkeys(k for _,k in faces))
  for k in colors:mesh.materials.append(mat(k))
  for poly,(ids,k) in zip(mesh.polygons,faces):
   poly.material_index=colors.index(k);poly.use_smooth=True
   for li,i in zip(poly.loop_indices,ids):
    x,y,z=vs[i]
    if k=='CAPTURE_INNER': u=(.37336-x)/.74672;v=(z-.01641)/.52310
    elif k=='CAPTURE_OUTER': u=(x-.01211)/.36501;v=(z-.01230)/.53131
    else:u,v=0,0
    uv.data[li].uv=(u,v)
  o=bpy.data.objects.new(old.name+'_'+part,mesh);S.collection.objects.link(o);o.parent=targets[part];finished.append(o)
 oe.to_mesh_clear()
bpy.ops.object.select_all(action='DESELECT')
for o in finished:o.select_set(True)
bpy.context.view_layer.objects.active=targets['Hinge']
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',use_selection=True,export_animations=False,export_materials='EXPORT')
