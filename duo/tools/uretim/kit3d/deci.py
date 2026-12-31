import bpy, bmesh, numpy as np
def weld(v,f,d):
    me=bpy.data.meshes.new('w'); me.from_pydata(v.tolist(),[],f.tolist()); b=bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b,verts=b.verts,dist=d); bmesh.ops.dissolve_degenerate(b,edges=b.edges,dist=d*.5); bmesh.ops.triangulate(b,faces=b.faces); b.to_mesh(me); b.free()
    V=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',V); F=np.empty(len(me.polygons)*3,np.int32); me.polygons.foreach_get('vertices',F); bpy.data.meshes.remove(me); return V.reshape(-1,3),F.reshape(-1,3)
def decimate(v,f,target):
    me=bpy.data.meshes.new('m'); me.from_pydata(v.tolist(),[],f.tolist()); o=bpy.data.objects.new('o',me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,target/len(f)); m.use_collapse_triangulate=True
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',V); e.calc_loop_triangles(); F=np.empty(len(e.loop_triangles)*3,np.int32); e.loop_triangles.foreach_get('vertices',F)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return V.reshape(-1,3),F.reshape(-1,3)
