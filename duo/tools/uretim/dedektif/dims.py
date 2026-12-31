import sys; sys.path.insert(0,'.')
import kit,os,json,glob
kit.PH='/tmp/duo-uretim/dedektif/ph'; from kit import *
import contextlib,io
reset(); R={}
for n in sorted(os.listdir(kit.PH+'/m')):
    if not os.path.exists(f'{kit.PH}/m/{n}/{n}.gltf'): continue
    try:
        with contextlib.redirect_stdout(io.StringIO()): r=ph(n)
        R[n]=[(x[0],[round(float(v),2) for v in x[3]-x[2]],len(x[1].polygons)) for x in r]
        for x in r: bpy.data.meshes.remove(x[1])
        kit._c.clear(); bpy.ops.outliner.orphans_purge(do_recursive=True)
    except Exception as e: R[n]=repr(e)[:80]
json.dump(R,open('../dims.json','w'))
