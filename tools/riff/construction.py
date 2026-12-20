"""Shared mesh construction tools for the Pepstep rest rig.

The caller supplies a Blender scene with the Riff armature and named materials.
Coordinates use X right, Y up, Z forward until Part.vert converts to Blender.
"""
import math
from math import sin, cos, pi
import bpy
from mathutils import Vector as V, geometry
from mathutils.bvhtree import BVHTree
from pockets import pocket_panels, pocket_keys
from physique import fit_garment

sides = [(-1, 'L'), (1, 'R')]

def xyz(v):
    x, y, z = v
    return (x, -z, y)


def linear(c):
    f = int(c, 16)/255
    return f/12.92 if f <= .04045 else ((f+.055)/1.055)**2.4


def shade_layer(name, mesh):
    # Low-frequency occlusion in bind space. Surface colors remain dyeable.
    # Paint "Shade" in Blender to adjust a fold without editing the palette.
    def ramp(x,a,b):
        u=max(0,min(1,(x-a)/(b-a)))
        return u*u*(3-2*u)

    name={'Dinner':'Windbreaker','DinnerArms':'Sleeves','Pleats':'Cargos','Oxford':'Runners',
          'Fox':'Head','FoxTail':'Plume','Wolf':'Head','Dog':'Head','WolfTail':'Plume','DogTail':'Plume',
          'Turtle':'Head','Monkey':'Head','MonkeyTail':'Brush','Shark':'Head','Varsity':'Windbreaker','Jersey':'Shirt','Gilet':'Hood','VarsityArms':'Sleeves',
          'Thermal':'Sleeves','Wide':'Cargos','Shorts':'Cargos','Taper':'Cargos','Hikers':'Runners',
          'Courts':'Runners','Bucket':'Peak','Knit':'Peak','Ranch':'Peak','Club':'Peak'}.get(name,name)
    if name not in ['Runners','Cargos','Pockets','Windbreaker','Hood','Shirt','Body','Peak','Plume','Brush','Sleeves','Head','Tux']:
        return
    layer=mesh.color_attributes.new(name='Shade',type='BYTE_COLOR',domain='POINT')
    for v in mesh.vertices:
        x,z,y=v.co
        x=abs(x)
        dark=0
        if name in ['Windbreaker','Hood','Shirt','Body']:
            dark=.37*ramp(y,2.25,2.67)+.24*ramp(y,1.94,1.52)
            dark+=.18*ramp(x,.226,.493)*(1-ramp(y,2.27,2.48))
        elif name=='Sleeves':
            dark=.24*ramp(y,2.37,1.66)
        elif name=='Cargos':
            dark=.46*ramp(y,1.232,1.533)+.32*ramp(y,.914,.662)+.247*ramp(x,.22,.025)
        elif name=='Pockets':
            dark=.23*ramp(y,1.27,1.03)
        elif name=='Runners':
            dark=.26*ramp(y,.184,0)+.174*ramp(y,.36,.484)
        elif name in ['Head','Tux']:
            dark=.23*ramp(y,3.349,3.597)+.127*ramp(y,2.926,2.657)
        elif name in ['Plume','Brush']:
            dark=.39*ramp(x,.966,.338)+.21*ramp(y,1.346,.676)
        elif name=='Peak':
            dark=.21*ramp(y,3.8,3.55)
        layer.data[v.index].color=(1-dark*.84,1-dark,1-dark*.91,1)


class Part:
    def __init__(self, name):
        self.name = name
        self.points = []
        self.weights = []
        self.faces = []
        self.colors = []
        self.pins = {}

    def vert(self, p, weight):
        self.points.append(xyz(p))
        self.weights.append({weight: 1.0} if isinstance(weight, str) else weight)
        return len(self.points)-1

    def face(self, ids, c):
        self.faces.append(ids)
        self.colors.append(c)

    def finish(self):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.points, [], self.faces)
        mesh.update()
        assert not mesh.validate(), self.name
        shade_layer(self.name,mesh)
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.scene.collection.objects.link(obj)
        rig = bpy.context.scene.objects['Riff']
        for key in dict.fromkeys(self.colors):
            mesh.materials.append(bpy.data.materials[key])
        for p, col in zip(mesh.polygons, self.colors):
            p.material_index = mesh.materials.find(col)
        for i, weights in enumerate(self.weights):
            for name, value in weights.items():
                group = obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name)
                group.add([i], value, 'REPLACE')
        obj.parent = rig
        obj.modifiers.new('Riff skin', 'ARMATURE').object = rig
        return obj

    def panel(self, pts, c, weight, reverse=False):
        ids = [self.vert(v, weight) for v in pts]
        self.face(ids[::-1] if reverse else ids, c)

    def join(self, rings, colors, close=True, facets=False):
        count = len(rings[0])
        color = lambda j, i: colors(j, i) if callable(colors) else colors
        for j in range(len(rings)-1):
            for i in range(count):
                k = (i+1) % count
                q = [rings[j][i], rings[j][k], rings[j+1][k], rings[j+1][i]]
                if facets:
                    if (i+j)%2:
                        q = q[1:] + q[:1]
                    self.face(q[:3], color(j, i))
                    self.face([q[2],q[3],q[0]], color(j, i))
                else:
                    self.face(q, color(j, i))
        if close:
            self.face(rings[0][::-1], color(0,0))
            self.face(rings[-1], color(len(rings)-2,0))

    def loft(self, rows, colors, bone, x=0, n=10, facets=True, phase=0):
        rings = []
        for j, row in enumerate(rows):
            y, w, d, z, offset = [*row, 0, 0][:5]
            ring = []
            for i in range(n):
                a = 2*pi*(i+phase)/n
                p = (x + offset + w*sin(a), y, z + d*cos(a))
                ring.append(self.vert(p,bone(j) if callable(bone) else bone))
            rings.append(ring)
        self.join(rings, colors, facets=facets)

    def tube(self, pts, radius, c, bone, n=6, squash=1):
        rings = []
        ref = V((0,0,1))
        for j, p in enumerate(pts):
            delta = (V(pts[min(j+1,len(pts)-1)]) - V(pts[max(0,j-1)])).normalized()
            if abs(delta.dot(ref)) > .98:
                ref = V((1,0,0))
            side = delta.cross(ref).normalized()
            ref = side.cross(delta).normalized()
            w = radius[j] if isinstance(radius,list) else radius
            ring = []
            for i in range(n):
                a = 2*pi*i/n
                v = V(p)+w*(side*sin(a) + ref*cos(a)*squash)
                ring.append(self.vert(v, bone(j) if callable(bone) else bone))
            rings.append(ring)
        self.join(rings,c,facets=True)

    def gem(self, pos, dim, col, b, n=10):
        x,y,z = pos
        w,h,d = dim
        self.loft([(y+h*sin(a),w*cos(a),d*cos(a),z) for a in [-1.46,-.75,0,.75,1.46]],col,b,x,n)

    def patch(self, points, c, b, s=1):
        # Recess insets into the parent surface, including in profile.
        pts = [(s*x,y,z) for x,y,z in points]
        if (V(pts[1])-V(pts[0])).cross(V(pts[2])-V(pts[1])).z < 0:
            pts.reverse()
        depth={'Flap':.084,'Lip':.149,'Tongue':.055,'Parchment':.077,'Spark':.047,'Indigo':.095}.get(c)
        if depth:
            self.join([[self.vert((x,y,z-d),b) for x,y,z in pts] for d in [depth,0]],c)
        else:
            self.panel(pts,c,b)

def sidepoints(pts,s):
    return [(s*x,y,z) for x,y,z in pts]


def keyed_part(make, channels):
    """Emit sculpted poses with the same indices and weights as their basis."""
    basis=make()
    obj=basis.finish()
    obj.shape_key_add(name="Basis")
    for name in channels:
        target=make(**{name:1})
        assert basis.faces==target.faces and basis.weights==target.weights
        key=obj.shape_key_add(name=name,from_mix=False)
        for vertex,p in zip(key.data,target.points):
            vertex.co=p
    return obj


def mouth(feline=False, fox=False):
    """A continuous lip edge, inner mouth, tongue and corner dimples."""
    def sculpt(Open=0,Smirk=0,Purse=0):
        part=Part('FoxSmile' if fox else 'Grin' if feline else 'Smile')
        top=[]
        bottom=[]
        # Width and the front contour are fitted to each muzzle. The upper
        # edge stays pinned to the bridge, the cheeks lift before the jaw.
        for i in range(-10,11):
            t=i/10
            u=abs(t)
            width=.219 if feline else (.313 if t<0 else .211)
            if fox: width=.276 if t<0 else .214
            x=t*width*(1-.34*Purse+.035*Smirk)
            lift=(.069 if t<0 else .04) if feline else (.087 if t<0 else .049)
            y=(2.918 if feline else 2.877)+lift*u*u+(.031 if feline else .023)*max(0,1-u*3)
            y+=Smirk*(.039 if t<0 else .016)*u**1.4-Purse*lift*u*u*.9
            y+=Open*(.009+.013*u)
            z=(.693-.325*abs(x) if feline else .733-.56*abs(x))+.004
            if fox: z=.858-.952*abs(x)
            z+=.013*Open*(1-u)+.022*Smirk*u
            if not feline:z+=.029*max(0,1-abs(x)/.162)
            h=(1-u*u)**1.37
            top.append((x,y+.01*(1-u*u),z))
            bottom.append((x,y-.012*(1-u*u)-Open*(.122 if feline else .106)*h,z-(.083 if feline else .151 if fox else .112)*Open*h-.01*h))
        def surface(i,alpha,depth=0):
            x,y,z=top[i]
            return (x,y+(bottom[i][1]-y)*alpha,z+(bottom[i][2]-z)*alpha+depth)
        # The lining has depth at oblique angles. All strips share the
        # same minimum opening so they fold into the smile on release.
        for i in range(20):
            for a,b in [(0,.45),(.45,1)]:
                part.panel([surface(i,a),surface(i,b),surface(i+1,b),surface(i+1,a)],'Lip','Jaw')
            for a in [0,1]:
                part.panel([surface(i,a),surface(i+1,a),surface(i+1,a,-.052),surface(i,a,-.052)],'Lip','Jaw',a==1)
        for i in range(5,14):
            def tongue(j):
                return surface(j,.943-.365*max(0,1-((j-9.5)/4.5)**2),-.004+.011*Open)
            part.panel([tongue(i),surface(i,.945,-.004+.011*Open),surface(i+1,.945,-.004+.011*Open),tongue(i+1)],'Tongue','Jaw')
        if not feline:
            x,y,z=top[0]
            part.tube([(x-.018,y-.021,z-.008),(x,y,z+.004),(x+.042,y+.013,z+.026)],
                      [.002,.011,.002],'Cocoa','Jaw',6)
        return part
    keyed_part(sculpt,['Open','Smirk','Purse'])

def muzzle(part):
    obj=part.finish()
    obj.shape_key_add(name="Basis")
    for name in ['Cheek','Chin']:
        key=obj.shape_key_add(name=name,from_mix=False)
        for i,p in enumerate(key.data):
            if part.weights[i]!={'Skull':1.0}:continue
            x,d,y=p.co
            if name=='Cheek' and d<0 and 2.73<y<3.09:
                strength=max(0,1-abs(y-3.0)/.26)*min(1,abs(x)/.41)
                p.co.z+=.038*strength
                p.co.y-=.019*strength
            if name=='Chin' and y<2.87:
                p.co.z-=.067*min(1,(2.87-y)/.167)
                p.co.y+=.018*min(1,(2.87-y)/.167)


def embroidery(obj,path,width,bone,color,back=False):
    """Project narrow stitches onto the actual triangulated pattern."""
    # Remember the underlying face so that even a small thread traversing a
    # large triangle follows the same shape keys when the wearer reaches.
    triangles=[(f[0],f[i],f[i+1]) for f in obj.faces for i in range(1,len(f)-1)]
    surface=BVHTree.FromPolygons(obj.points,triangles,all_triangles=True)
    ribbon=[]
    # Miter the ribs of sewn lettering at the original design corners,
    # then subdivide both edges together. Turning a full-width stitch
    # at the final sample of each line folds the inside corner over itself.
    closed=path[0]==path[-1]
    points=[V(p) for p in (path[:-1] if closed else path)]
    ribs=[]
    for j,p in enumerate(points):
        before=(p-points[j-1]).normalized()
        after=(points[(j+1)%len(points)]-p).normalized()
        if not closed and j==0:before=after
        if not closed and j==len(points)-1:after=before
        tangent=(before+after).normalized()
        ribs.append(V((tangent.y,-tangent.x))/max(.55,tangent.dot(before)))
    samples=[]
    for j in range(len(points) if closed else len(points)-1):
        k=(j+1)%len(points)
        count=max(1,math.ceil((points[j]-points[k]).length/.033))
        samples.extend((points[j].lerp(points[k],i/count),ribs[j].lerp(ribs[k],i/count))
                       for i in range(count))
    if not closed:
        samples.append((points[-1],ribs[-1]))
    for (x,y),normal in samples:
        ring=[]
        height=.014 if obj.name in {'Jersey','Varsity'} else .009
        for r,lift in [(-1,-.013),(-1,height),(1,height),(1,-.013)]:
            dx=x+r*width*normal.x
            dy=y+r*width*normal.y
            hit,_,index,_=surface.ray_cast((dx,1 if back else -1,dy),(0,-1 if back else 1,0))
            assert hit is not None, (obj.name,dx,dy)
            tri=triangles[index]
            coeff=geometry.barycentric_transform(hit,*(V(obj.points[i]) for i in tri),
                                                V((1,0,0)),V((0,1,0)),V((0,0,1)))
            vertex=obj.vert((dx,dy,-hit.y+(-lift if back else lift)),bone)
            obj.pins[vertex]=list(zip(tri,coeff))
            ring.append(vertex)
        ribbon.append(ring)
    if closed:ribbon.append(ribbon[0])
    obj.join(ribbon,color,close=not closed,facets=True)


def fit_stitches(part,key):
    for i,parents in part.pins.items():
        co=V(part.points[i])
        for parent,weight in parents:
            co+=weight*(key.data[parent].co-V(part.points[parent]))
        key.data[i].co=co


def chevron(obj,cx,y,r,bone,color):
    embroidery(obj,[(cx+r*x,y+r*h) for x,h in [
        (-1,-.28),(-.21,.472),(0,.24),(.304,-.094),(.602,.168),(1,-.258)]],
        r*.108,bone,color)


def tailor(part):
    """Anchor a light elastic hem at the hips and lift the side seams with the arms."""
    lift=pocket_panels(part)
    for i,(x,d,y) in enumerate(part.points):
        if part.weights[i]!={'Chest':1.}:continue
        waist=.72*max(0,min(1,(2.11-y)/.59))
        if waist:
            part.weights[i]={'Chest':1-waist,'Pelvis':waist}
    for i,parents in part.pins.items():
        weights={}
        for parent,factor in parents:
            for name,w in part.weights[parent].items():
                weights[name]=weights.get(name,0)+w*max(0,factor)
        part.weights[i]=weights
    obj=part.finish()
    obj.shape_key_add(name="Basis")
    for s,k in sides:
        key=obj.shape_key_add(name="Reach"+k,from_mix=False)
        for i,p in enumerate(key.data):
            x,d,y=p.co
            if 'Chest' not in part.weights[i]:continue
            underarm=max(0,min(1,(x*s-.128)/.389))
            side=max(0,1-abs(y-2.275)/.99)
            p.co.z+=underarm*(.118*side+.027)
            p.co.x+=s*.048*underarm*side
            p.co.y+=.038*underarm*max(0,1-abs(y-2.014)/.235)*(-1 if d>0 else 1)
        fit_stitches(part,key)
    pocket_keys(obj,lift)
    gather=obj.shape_key_add(name='Gather',from_mix=False)
    for i,p in enumerate(gather.data):
        if 'Pelvis' not in part.weights[i]:continue
        x,d,y=p.co
        front=max(0,min(1,-d/.24))
        bottom=max(0,min(1,(2.013-y)/.49))
        p.co.z+=bottom*(.05+.102*front)
        p.co.x*=1+.058*bottom
        p.co.y-=front*max(0,1-abs(1.856-y)/.21)*.068
    fit_stitches(part,gather)
    fit_garment(part,obj,fit_stitches)
    return obj


def elbow_weights(k):
    u='Arm'+k
    v='Sleeve'+k
    e='Elbow'+k
    return [v,v,v,v,{v:.78,e:.22},{v:.38,e:.62},e,
            {u:.39,e:.61},{u:.8,e:.2},u,u,{u:.83,'Chest':.17},{u:.46,'Chest':.54}]
