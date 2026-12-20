"""Blender construction file for Riff. All points below use X right, Y up, Z forward.
Use export.py on the editable blend for subsequent hand edits.
"""
import bpy
import math
from mathutils import Vector, Quaternion
from pathlib import Path
from math import sin, cos, pi
import sys

base = Path(sys.argv[-1]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30
V = Vector


def xyz(v):
    x, y, z = v
    return (x, -z, y)


def bone(name, center, parent=None):
    b = rig.data.edit_bones.new(name)
    b.head = xyz(center)
    b.tail = V(b.head) + V((0, 0, .155))
    b.align_roll((0, -1, 0))
    if parent:
        b.parent = rig.data.edit_bones[parent]
    return b


bpy.ops.object.armature_add(enter_editmode=True)
rig = bpy.context.object
rig.name = 'Riff'
rig.data.edit_bones.remove(rig.data.edit_bones[0])
bone('Pelvis', (0, 1.65, 0))
bone('Chest', (0, 1.65, 0), 'Pelvis')
bone('Skull', (0, 3.19, 0), 'Chest')
bone('Tail', (0, 1.54, -.28), 'Pelvis')
bone('Curl', (-1.145, 1.11, -.52), 'Tail')
bone('Tip', (-1.55, 1.78, -.42), 'Curl')
bone('Visor', (0, 3.64, -.028), 'Skull')
bone('Jaw', (0, 3.006, .72), 'Skull')
sides = [(-1, 'L'), (1, 'R')]
for s, k in sides:
    bone('Wing'+k,(s*.312,2.107,-.349),'Chest')
    bone('Ear'+k, (.56*s, 3.465, -.063), 'Skull')
    bone('Lid'+k, (.303*s, 3.234, .59), 'Skull')
    bone('Gaze'+k, (.298*s, 3.232, .61), 'Lid'+k)
    bone('Brow'+k, (.342*s, 3.412, .51), 'Skull')
    bone('Arm'+k, (.556*s, 2.391, 0), 'Chest')
    bone('Sleeve'+k, (.556*s, 1.932, 0), 'Arm'+k)
    bone('Paw'+k, (.556*s, 1.482, 0), 'Sleeve'+k)
    bone('Thigh'+k, (.285*s, 1.63, 0), 'Pelvis')
    bone('Shin'+k, (.285*s, .93, 0), 'Thigh'+k)
    bone('Foot'+k, (.285*s, .245, 0), 'Shin'+k)
bpy.ops.object.mode_set(mode='OBJECT')
rig.data.display_type = 'STICK'
rig.show_in_front = False

# Swatches stay named, including the ones that can be dyed in the app.
palette = dict(
    Cocoa='493740', Espresso='2c2230', Coal='1d1723', Nose='231c23',
    Fawn='a58679', Oat='ebcab0', Sand='ffe2bf', Biscuit='cc9f83',
    Parchment='ffdfbf', Light='fff3da', Spark='fffbed', Tuft='b49485',
    Iris='5c382c', Lip='391e23', Tongue='ed7b73',
    Night='272638', Carbon='343040', Tar='191725', Trim='514452',
    Shell='ed7020', Sun='ff9935', Fold='b84a19', Tape='fff1d2',
    Lining='89401f', Zip='cda77c', Sole='f0dbca', Welt='b69585',
    Shoe='f58228', Mesh='53444b', Slate='413949', Shin='695b63',
    TuxInk='232336', Indigo='453f5a', Chalk='ffebd4', Peach='ef9478', Dust='9e5863',
    Petrol='177a80', Mint='8ce3c2', Badge='ffbc59', Laces='ffeacf', Twill='322d3b', Flap='4b4250',
    Contrast='1b1a26', Cuff='261f2a'
)


def linear(c):
    f = int(c, 16)/255
    return f/12.92 if f <= .04045 else ((f+.055)/1.055)**2.4


mats = {}
for key, value in palette.items():
    material = bpy.data.materials.new(key)
    material.diffuse_color = [linear(value[i:i+2]) for i in [0, 2, 4]] + [1]
    material.roughness = .38 if key in ['Nose', 'Iris'] else .84
    material.use_nodes = True
    pbr = material.node_tree.nodes.get('Principled BSDF')
    pbr.inputs['Base Color'].default_value = material.diffuse_color
    pbr.inputs['Roughness'].default_value = material.roughness
    mats[key] = material



def shade_layer(name, mesh):
    # Low-frequency occlusion in bind space. Surface colors remain dyeable.
    # Paint "Shade" in Blender to adjust a fold without editing the palette.
    def ramp(x,a,b):
        u=max(0,min(1,(x-a)/(b-a)))
        return u*u*(3-2*u)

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
        sc.collection.objects.link(obj)
        for key in dict.fromkeys(self.colors):
            mesh.materials.append(mats[key])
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

# Face topology. Each row runs from the bridge to the cheek point and on
# to the back seam. The mask and brow stripes are faces in the same skin.
face = Part('Head')
sk = 'Skull'
cage = [
[(0,2.656,.239),(.146,2.687,.166),(.216,2.695,.071),(.269,2.712,-.049),(.25,2.724,-.185),(.163,2.738,-.267),(.1,2.741,-.29),(0,2.74,-.31)],
[(0,2.734,.461),(.213,2.752,.403),(.435,2.761,.261),(.652,2.803,.052),(.556,2.836,-.189),(.473,2.84,-.345),(.242,2.839,-.463),(0,2.851,-.51)],
[(0,2.953,.727),(.176,2.977,.656),(.422,3.012,.507),(.917,3.031,.146),(.757,3.044,-.131),(.574,3.048,-.381),(.312,3.056,-.528),(0,3.053,-.592)],
[(0,3.101,.675),(.147,3.067,.646),(.409,3.064,.532),(.844,3.055,.191),(.728,3.089,-.175),(.599,3.139,-.349),(.294,3.164,-.547),(0,3.17,-.61)],
[(0,3.262,.585),(.109,3.253,.591),(.379,3.236,.539),(.744,3.181,.244),(.704,3.199,-.148),(.582,3.267,-.397),(.338,3.29,-.541),(0,3.292,-.623)],
[(0,3.406,.527),(.165,3.415,.56),(.394,3.481,.469),(.641,3.347,.227),(.642,3.366,-.094),(.538,3.434,-.339),(.306,3.478,-.487),(0,3.47,-.561)],
[(0,3.527,.48),(.208,3.558,.476),(.407,3.552,.353),(.55,3.503,.177),(.555,3.525,-.09),(.412,3.548,-.312),(.264,3.566,-.44),(0,3.58,-.505)],
[(0,3.777,.089),(.091,3.776,.067),(.16,3.762,.044),(.184,3.762,0),(.188,3.753,-.086),(.16,3.76,-.15),(.099,3.759,-.201),(0,3.761,-.229)]
]
colors = [
['Oat','Oat','Biscuit','Fawn','Fawn','Cocoa','Cocoa'],
['Sand','Sand','Oat','Biscuit','Oat','Fawn','Cocoa'],
['Parchment','Parchment','Sand','Oat','Biscuit','Fawn','Cocoa'],
['Fawn','Espresso','Espresso','Cocoa','Cocoa','Espresso','Cocoa'],
['Fawn','Espresso','Espresso','Oat','Fawn','Cocoa','Cocoa'],
['Cocoa','Sand','Sand','Fawn','Fawn','Fawn','Cocoa'],
['Cocoa','Fawn','Fawn','Cocoa','Cocoa','Cocoa','Cocoa']]
for s,k in sides:
    rings = [[face.vert(p,sk) for p in sidepoints(row,s)] for row in cage]
    for j in range(len(rings)-1):
        for i in range(7):
            q = [rings[j][i],rings[j][i+1],rings[j+1][i+1],rings[j+1][i]]
            if s<0: q.reverse()
            if (i+j)%2: q=q[1:]+q[:1]
            face.face(q[:3],colors[j][i])
            face.face([q[0],q[2],q[3]],colors[j][i])
    face.face(rings[0][::-s], 'Cocoa')
    face.face(rings[-1][::s], 'Cocoa')
    # A recessed, folded triangular ear with the rim facing the viewer.
    b = 'Ear'+k
    edge=[(.419,3.414,.066),(.68,3.315,.026),(.896,3.574,-.055),(.926,3.913,-.119),(.581,3.735,-.034),(.418,3.581,.019)]
    loops=[]
    for r,d in [(.09,-.256),(.87,-.105),(1,.005),(.9,.06),(.62,.061),(.455,-.013),(.08,-.022)]:
        loops.append([face.vert((s*(.662+(x-.662)*r),3.57+(y-3.57)*r,z*r+d),b) for x,y,z in edge[::s]])
    face.join(loops,lambda j,i: ['Cocoa','Fawn','Oat','Sand','Cocoa','Espresso'][j],facets=True)

    # A softly domed eye set into the charcoal plane. The whole lid can
    # close over a moving gaze without leaving highlights behind.
    def lens(x,y,d=0):
        return (s*x,y,.606-.331*(x-.282)-.306*(y-3.23)+d)
    e = 'Lid'+k
    rim = [(.134,3.192),(.19,3.136),(.28,3.125),(.361,3.139),(.442,3.182),(.486,3.246),(.421,3.288),(.323,3.301),(.218,3.274),(.164,3.236)]
    # Recessed mask sockets support the lid, including at profile angles.
    socket=[]
    for size,depth in [(1.42,-.19),(1.27,-.036),(1.17,-.003)]:
        socket.append([face.vert(lens(.308+(x-.308)*size,3.215+(y-3.215)*size,depth),sk) for x,y in rim[::s]])
    face.join(socket,'Espresso',facets=True)
    for scale,depth,col in [(1.165,.002,'Coal'),(1,.011,'Light')]:
        pts=[lens(.309+(x-.309)*scale,3.215+(y-3.215)*scale,depth) for x,y in rim]
        face.panel(pts[::s],col,e)
    x=.298-s*.06
    for radius,y_offset,color,depth in [(.099,0,'Iris',.016),(.082,.007,'Coal',.019),(.017,.002,'Spark',.027)]:
        offset=-s*.045 if color=='Spark' else 0
        face.panel([lens(x+offset+radius*cos(i*pi/8),3.229+y_offset+radius*sin(i*pi/8),depth) for i in range(16)][::s],color,'Gaze'+k)
    face.panel([lens(x,y,.031) for x,y in [(.123,3.202),(.218,3.231),(.333,3.255),(.422,3.246),(.502,3.222),(.459,3.289),(.341,3.335),(.227,3.306)]][::s],'Espresso',e)
    face.patch([(.141,3.326,.62),(.239,3.438,.557),(.375,3.472,.485),(.478,3.426,.392),(.352,3.423,.524),(.228,3.387,.593)],'Parchment','Brow'+k,s)

# Bridge, nose leather and asymmetric smile.
face.loft([(2.868,.051,.041,.678),(2.93,.167,.095,.655),(3.035,.172,.12,.645),(3.084,.07,.07,.629)],'Parchment',sk,n=8)
face.loft([(2.945,.029,.026,.791),(2.993,.087,.047,.795),(3.047,.118,.053,.778),(3.067,.077,.029,.764)],'Nose',sk,n=8)
face.gem((-.034,3.04,.826),(.026,.01,.006),'Oat',sk)
face.tube([(0,2.961,.79),(-.012,2.926,.769),(-.003,2.893,.739)],[.006,.009,.009],'Cocoa',sk)
face.finish()
smile = Part('Smile')
smile.tube([(-.324,2.97,.585),(-.275,2.926,.603),(-.201,2.891,.625),(-.127,2.876,.675),(-.058,2.882,.711),(-.003,2.894,.74),(.073,2.881,.706),(.147,2.901,.659),(.198,2.94,.634)],[.003,.014,.014,.012,.012,.01,.011,.01,.003],'Lip',sk)
smile.tube([(-.336,2.935,.573),(-.316,2.961,.592),(-.278,2.975,.609)],[.002,.01,.002],'Cocoa',sk)
smile.finish()

# Open smile and closed-eye arcs are separate expression layers.
laugh = Part('Laugh')
laugh.patch([(-.30,2.95,.617),(-.13,2.884,.714),(0,2.907,.762),(.207,2.939,.696),(.139,2.827,.691),(.045,2.779,.679),(-.079,2.788,.688),(-.18,2.84,.693)],'Lip','Jaw')
laugh.patch([(-.133,2.821,.698),(-.051,2.849,.714),(.061,2.837,.723),(.101,2.803,.717),(.017,2.781,.705),(-.066,2.793,.694)],'Tongue','Jaw')
laugh.patch([(-.24,2.932,.654),(-.153,2.894,.717),(-.194,2.861,.713)],'Spark','Jaw')
laugh.finish()
wink=Part('Wink')
for s,k in sides:
    wink.tube(sidepoints([(.139,3.169,.634),(.252,3.255,.61),(.326,3.26,.581),(.457,3.196,.545)],s),[.009,.028,.029,.006],'Coal',sk)
wink.finish()

hair=Part('Fringe')
for x,y,l,ang in [(-.124,3.612,.18,-.21),(.075,3.588,.282,.127),(.241,3.635,.231,.137)]:
    hair.loft([(y-l,.006,.008,.614,x+ang),(y-.097,.116,.063,.527,x+ang*.35),(y,.151,.117,.394,x),(y+.1,.071,.061,.302,x)],lambda j,i: ['Fawn','Tuft','Oat','Oat','Tuft','Fawn'][i],sk,n=6)
hair.finish()


def chevron(obj,cx,y,z,r,bone,color):
    obj.tube([(cx+r*x,y+r*h,z) for x,h in [(-1,-.28),(-.21,.472),(.304,-.094),(.602,.168),(1,-.258)]],r*.119,color,bone,4,.46)


hat = Part('Peak')
hat.loft([(3.529,.705,.653,-.028),(3.57,.733,.679,-.025),(3.822,.657,.58,-.06),(3.978,.427,.406,-.083),(4.008,.169,.154,-.077)],lambda j,i: 'Tar' if not j else 'Night','Visor',n=12)
hat.gem((0,4.016,-.075),(.076,.03,.073),'Tape','Visor')
# Curved, two-tone bill with a bright binding along the leading edge.
for i in range(-5,5):
    def bill(q,r,layer):
        u=q/5
        return (.708*u,3.588+.113*r-.156*u*u+.034*layer,.321+r*.764-.15*u*u)
    for layer,col in [(0,'Fold'),(1,'Shell')]:
        hat.panel([bill(i,0,layer),bill(i,1,layer),bill(i+1,1,layer),bill(i+1,0,layer)],col,'Visor',layer==0)
    hat.panel([bill(i,1,0),bill(i+1,1,0),bill(i+1,1,1),bill(i,1,1)],'Sun','Visor')
for i in [-5,5]:
    hat.panel([bill(i,0,0),bill(i,1,0),bill(i,1,1),bill(i,0,1)],'Shell','Visor',i>0)
hat.tube([(-.209,3.748,.531),(-.052,3.895,.462),(.071,3.809,.52),(.132,3.851,.482),(.212,3.758,.524)],.022,'Tape','Visor',4)
for s,k in sides:
    hat.tube(sidepoints([(.298,3.574,.6),(.231,3.818,.475),(.162,3.971,.279),(.071,4.004,.095)],s),.006,'Carbon','Visor')
    hat.tube(sidepoints([(.386,3.596,-.571),(.331,3.804,-.562),(.214,3.976,-.441),(.136,4.003,-.18)],s),.006,'Carbon','Visor')
for s,k in sides:
    for z in [-.161,.015]:
        hat.gem((s*.674,3.713,z),(.011,.026,.026),'Tar','Visor')
hat.tube([(-.262,3.637,-.627),(0,3.649,-.689),(.262,3.637,-.627)],.045,'Shell','Visor')
hat.finish()


# The ear cups and flight pack are removable, bone-mounted assemblies.
phones=Part('Headset')
band=Part('Band')
for s,k in sides:
    centers=[(.641,3.257,.192),(.738,3.262,.236),(.834,3.265,.279),(.895,3.267,.303),(.942,3.269,.32),(.964,3.27,.327)]
    phones.tube(sidepoints(centers,s),[.183,.246,.242,.226,.199,.158],
         lambda j,i:['Tar','Night','Petrol','Mint','Shell'][j],sk,12)
    phones.tube(sidepoints([(.897,3.221,.474),(.934,3.29,.413),(.974,3.262,.33),(1.004,3.334,.246)],s),.018,'Tape',sk,5)
    phones.tube(sidepoints([(.787,3.329,.29),(.781,3.56,.235),(.669,3.661,.199)],s),.049,'Petrol',sk,7)
    band.tube(sidepoints([(.781,3.546,.228),(.637,3.748,.174),(.431,3.878,.089),(.174,3.947,.054),(0,3.954,.05)],s),.056,'Petrol',sk,7,1.53)
    band.tube(sidepoints([(.752,3.532,.224),(.603,3.70,.167),(.408,3.832,.085),(.154,3.89,.054),(0,3.89,.05)],s),.041,'Carbon',sk,7,1.43)
phones.finish()
band.finish()

pack=Part('Flight')
for s,k in sides:
    b='Wing'+k
    # Overlapping, tapered aerofoils, with bevels along their leading edges.
    for j in range(3):
        length=1-.133*j
        blade=[(.362,2.218-j*.093),(.715,2.633-j*.206),(1.29*length,2.804-j*.301),
               (1.607*length,2.838-j*.341),(1.409*length,2.591-j*.299),(.982*length,2.28-j*.202),(.534,2.088-j*.135)]
        strips=[]
        for r,z in [(.94,-.101),(1,0),(.9,.064)]:
            strips.append([pack.vert((s*(.846*length+(x-.846*length)*r),
                      (2.437-j*.241)+(y-(2.437-j*.241))*r,-.56-.036*j+z),b) for x,y in blade[::s]])
        pack.join(strips,lambda row,i:'Slate' if row==0 else 'Sole' if i in [3,4,5] else 'Tape',facets=True)
    pack.tube(sidepoints([(.208,2.06,-.241),(.411,2.144,-.469),(.589,2.203,-.515),(.875,2.467,-.544)],s),[.145,.187,.134,.027],'Night',b,7)
    pack.tube(sidepoints([(.352,2.126,-.385),(.422,2.154,-.496),(.458,2.17,-.638),(.48,2.181,-.691)],s),[.159,.193,.162,.109],lambda j,i:['Fold','Shell','Sun'][j],b,10)
    pack.tube(sidepoints([(.48,2.181,-.688),(.499,2.19,-.709)],s),.076,'Carbon',b,9)
pack.finish()

tail = Part('Plume')
# Counterweight arcing outside the hip and back toward the flank.
tail.tube([(0,1.51,-.244),(-.361,1.331,-.479),(-.77,1.147,-.588),(-1.113,1.143,-.592),
           (-1.391,1.33,-.535),(-1.47,1.67,-.442),(-1.358,1.964,-.346),(-1.182,2.127,-.336),(-.936,2.058,-.398)],
          [.191,.239,.316,.388,.449,.406,.346,.244,.065],
          lambda j,i:['Cocoa','Oat','Cocoa','Espresso','Oat','Cocoa','Espresso','Biscuit'][j],
          lambda j:['Tail','Tail',{'Tail':.75,'Curl':.25},{'Tail':.46,'Curl':.54},'Curl',{'Curl':.52,'Tip':.48},'Tip','Tip','Tip'][j],9,.94)
tail.finish()


# Tuxedo fit test. Same joint coordinates and apparel envelope as Riff,
# independent topology for the tapered jaw, ears, white blaze and tail.
cat=Part('Tux')
grin=Part('Grin')
purr=Part('Purr')
squint=Part('Squint')
for s,k in sides:
    shell=[
        [(0,2.658,.206),(.129,2.674,.161),(.223,2.692,.051),(.256,2.703,-.023),(.152,2.705,-.189),(0,2.726,-.244)],
        [(0,2.748,.473),(.147,2.758,.438),(.329,2.791,.342),(.457,2.817,.062),(.386,2.806,-.277),(0,2.802,-.432)],
        [(0,2.954,.669),(.184,2.96,.622),(.399,2.993,.491),(.681,3.032,.11),(.516,3.002,-.328),(0,2.999,-.543)],
        [(0,3.126,.641),(.106,3.103,.619),(.418,3.109,.507),(.708,3.164,.036),(.567,3.189,-.374),(0,3.221,-.582)],
        [(0,3.331,.576),(.038,3.324,.57),(.446,3.331,.465),(.692,3.403,.04),(.523,3.442,-.417),(0,3.425,-.592)],
        [(0,3.522,.525),(.127,3.532,.503),(.383,3.544,.43),(.631,3.557,.041),(.465,3.562,-.374),(0,3.576,-.53)],
        [(0,3.77,.16),(.12,3.768,.127),(.192,3.757,.094),(.278,3.739,.027),(.234,3.732,-.167),(0,3.747,-.238)]
    ]
    rows=[[cat.vert(p,sk) for p in sidepoints(row,s)] for row in shell]
    for j in range(len(rows)-1):
        for i in range(5):
            col='Chalk' if (j<2 and i<2 or j<4 and i==0) else ('Indigo' if j==5 or (j==3 and i==3) else 'TuxInk')
            quad=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]][::s]
            cat.face(quad[:3],col)
            cat.face([quad[2],quad[3],quad[0]],col)
    cat.face(rows[0][::-s],'Chalk')
    cat.face(rows[-1][::s],'Indigo')
    e='Ear'+k
    edge=[(.383,3.501,.147),(.69,3.345,.061),(.834,3.719,.042),(.867,4.07,-.04),(.744,3.981,.007),(.426,3.693,.092)]
    folds=[]
    for r,d in [(.09,-.25),(.95,-.113),(1,.026),(.775,.037),(.58,.018),(.375,-.04),(.066,-.071)]:
        folds.append([cat.vert((s*(.65+(x-.65)*r),3.676+(y-3.676)*r,z*r+d),e) for x,y,z in edge[::s]])
    cat.join(folds,lambda j,i:['Indigo','TuxInk','Indigo','Tar','Peach','Dust'][j],facets=True)

    def lens_cat(x,y,d=0):
        return (s*x,y,.584-.347*(x-.3)-.262*(y-3.232)+d)
    e='Lid'+k
    rim=[(.121,3.187),(.172,3.127),(.239,3.096),(.332,3.103),(.417,3.145),(.518,3.316),(.362,3.337),(.256,3.342),(.152,3.293)]
    socket=[]
    for size,depth in [(1.26,-.193),(1.2,-.028),(1.15,.003)]:
        socket.append([cat.vert(lens_cat(.304+(x-.304)*size,3.211+(y-3.211)*size,depth),sk) for x,y in rim[::s]])
    cat.join(socket,'TuxInk',facets=True)
    for size,depth,col in [(1.138,.009,'Tar'),(1,.013,'Mint')]:
        cat.panel([lens_cat(.304+(x-.304)*size,3.211+(y-3.211)*size,depth) for x,y in rim[::s]],col,e)
    x=.294-s*.046
    for radius,height,offset,color,depth in [(.105,.114,.006,'Petrol',.017),(.074,.112,.006,'Coal',.02),(.022,.02,.034,'Spark',.026)]:
        cat.panel([lens_cat(x+(-s*.041 if color=='Spark' else 0)+radius*cos(i*pi/8),3.227+offset+height*sin(i*pi/8),depth) for i in range(16)][::s],color,'Gaze'+k)
    cat.panel([lens_cat(x,y,.031) for x,y in [(.115,3.238),(.212,3.268),(.336,3.298),(.496,3.302),(.54,3.352),(.387,3.365),(.243,3.379),(.154,3.331)]][::s],'TuxInk',e)
    cat.patch([(.145,3.377,.569),(.256,3.448,.532),(.387,3.448,.478),(.456,3.397,.45),(.309,3.406,.51),(.218,3.392,.548)],'Indigo','Brow'+k,s)
    cat.tube(sidepoints([(.154,3.376,.576),(.264,3.423,.526),(.393,3.425,.481),(.457,3.393,.45)],s),[.011,.032,.024,.004],'Indigo','Brow'+k,6)
    squint.tube(sidepoints([(.139,3.187,.667),(.25,3.233,.615),(.33,3.238,.584),(.471,3.212,.541)],s),[.006,.021,.022,.005],'Mint',sk,6)
    grin.tube(sidepoints([(0,2.948,.688),(.072,2.912,.674),(.143,2.92,.641),(.209,2.962+(s<0)*.032,.606)],s),[.009,.013,.011,.003],'Tar',sk,7)
    for x,y,z in [(.211,3.015,.616),(.261,2.987,.588),(.197,2.965,.62)]:
        cat.gem((s*x,y,z),(.012,.012,.014),'Dust',sk,6)
cat.loft([(2.95,.014,.026,.655),(3.036,.094,.035,.657),(3.055,.052,.022,.644)],'Peach',sk,n=7)
cat.tube([(0,2.996,.675),(0,2.941,.679)],.009,'Tar',sk)
purr.patch([(-.207,2.976,.618),(-.116,2.913,.657),(0,2.947,.695),(.214,2.962,.625),(.124,2.827,.62),(.009,2.797,.634),(-.112,2.84,.639)],'Lip','Jaw')
purr.patch([(-.119,2.837,.644),(-.041,2.867,.665),(.053,2.858,.673),(.096,2.822,.657),(.009,2.802,.655)],'Tongue','Jaw')
for part in [cat,grin,purr,squint]:part.finish()
brush=Part('Brush')
brush.tube([(0,1.514,-.221),(-.244,1.328,-.483),(-.635,1.121,-.511),(-.987,1.101,-.527),(-1.215,1.262,-.528),
     (-1.29,1.618,-.502),(-1.214,1.976,-.468),(-1.214,2.164,-.435),(-1.325,2.294,-.384),(-1.484,2.316,-.327),(-1.598,2.24,-.288),(-1.61,2.179,-.265)],
     [.151,.145,.133,.122,.113,.11,.104,.112,.126,.112,.081,.031],
     lambda j,i: 'Chalk' if j>7 else 'TuxInk',
     lambda j:['Tail','Tail',{'Tail':.75,'Curl':.25},{'Tail':.52,'Curl':.48},'Curl',{'Curl':.64,'Tip':.36},{'Curl':.24,'Tip':.76}][j] if j<=6 else 'Tip',9)
brush.finish()

ch='Chest'
body=Part('Body')
body.loft([(1.522,.352,.267),(1.89,.398,.268),(2.28,.492,.327),(2.472,.421,.281),(2.561,.274,.25),(2.9,.271,.236)],'Cocoa',ch,n=12)
body.loft([(1.676,.338,.252),(2.179,.408,.282),(2.506,.191,.266)],'Sand',ch)
for s,k in sides:
    body.loft([(1.312,.122,.103),(1.564,.142,.137),(1.912,.173,.166),(2.16,.183,.182),(2.401,.176,.143)],'Cocoa',lambda j:['Paw'+k,'Sleeve'+k,{'Sleeve'+k:.55,'Arm'+k:.45},'Arm'+k,'Arm'+k][j],.556*s,8)
    body.gem((.556*s,1.391,.074),(.168,.187,.134),'Espresso','Paw'+k)
    for i in range(3):
        body.gem((.556*s+(i-1)*.085,1.279,.127),(.058,.096,.073),'Coal','Paw'+k,7)
    body.gem((.43*s,1.407,.142),(.073,.092,.071),'Espresso','Paw'+k)
body.finish()

# Open windbreaker. The front opening and its zipper are actual garment
# edges. The outer shoulder gussets share their weights with the sleeves.
jacket = Part('Windbreaker')
jacket.loft([(1.513,.456,.339),(1.635,.457,.364),(1.911,.465,.357),(2.32,.527,.372),(2.467,.448,.328),(2.555,.264,.251)],'Tape',ch,n=14)
jacket.loft([(2.452,.314,.273),(2.536,.319,.279)],'Welt',ch,n=12)
chevron(jacket,0,2.229,.378,.132,ch,'Night')
edges = [(1.533,.514,.402,.433),(1.62,.532,.43,.407),(1.681,.557,.446,.379),
         (1.886,.586,.45,.32),(2.167,.621,.46,.244),(2.365,.638,.426,.352),
         (2.477,.552,.371,.449),(2.54,.399,.336,.594),(2.683,.534,.441,.705)]
loops=[]
for j,(y,w,d,opening) in enumerate(edges):
    loop=[]
    for i in range(17):
        a=opening+i*(2*pi-2*opening)/16
        v=y+(.045*sin(i*2.7+j) if j in [2,3,4,5] else 0)
        if j==8: v-=.187*abs(i-8)/8
        loop.append(jacket.vert((w*sin(a),v,d*cos(a)),ch))
    loops.append(loop)
for j in range(len(loops)-1):
    for i in range(16):
        c='Cuff' if j==0 else 'Night' if j>=7 else 'Shell'
        if j in [2,3,4] and i in [3,12]: c='Fold'
        if j==5 and i in [1,14]: c='Sun'
        a,b,d,e=loops[j][i],loops[j][i+1],loops[j+1][i+1],loops[j+1][i]
        jacket.face([a,b,d],c)
        jacket.face([d,e,a],c)
for s,k in sides:
    pts=[(s*w*sin(a),y,d*cos(a)+.002) for y,w,d,a in edges[:-1]]
    jacket.tube(pts,.017,'Zip',ch,5)
    jacket.tube(pts[:3],.019,'Tar',ch,5)
    jacket.tube([pts[1],(s*.205,1.437,.461),(s*.221,1.219,.477)],.021,'Tape',ch,4)
    jacket.tube([(s*.218,1.268,.477),(s*.223,1.195,.477)],.027,'Shell',ch,4)
    # folded lapel with a contrasting inner face
    jacket.patch([(.146,2.381,.41),(.322,2.622,.336),(.526,2.674,.142),(.412,2.431,.323)],'Fold',ch,s)
    jacket.patch([(.155,2.371,.428),(.37,2.516,.394),(.526,2.674,.163),(.302,2.428,.41)],'Sun',ch,s)
    jacket.tube(sidepoints([(.303,1.72,.397),(.421,1.863,.352),(.478,1.942,.304)],s),.036,'Night',ch,4,.67)
    jacket.tube(sidepoints([(.274,1.717,.412),(.408,1.902,.374)],s),.011,'Sun',ch,4)
chevron(jacket,-.302,2.279,.391,.094,ch,'Light')
jacket.tube([(.244,2.308,.421),(.387,2.339,.385)],.024,'Night',ch,4)
jacket.tube([(-.162,2.349,-.392),(0,2.392,-.413),(.125,2.366,-.393)],.021,'Tape',ch,5)
jacket.finish()

tee=Part('Shirt')
tee.loft([(1.521,.482,.398),(1.65,.534,.396),(1.995,.52,.409),(2.321,.589,.393),(2.491,.461,.328),(2.547,.299,.281)],lambda j,i:'Cuff' if j==0 else 'Shell',ch,n=12)
tee.loft([(2.453,.368,.325),(2.562,.339,.312)],'Cuff',ch)
chevron(tee,0,2.175,.424,.241,ch,'Tape')
for s,k in sides:
    tee.tube(sidepoints([(.386,1.595,.259),(.462,1.734,.185),(.503,1.947,.066)],s),.022,'Sun',ch,4)
    tee.tube(sidepoints([(.427,1.609,.213),(.488,1.755,.127),(.511,1.922,.012)],s),.012,'Tape',ch,4)
    tee.loft([(2.012,.233,.251),(2.109,.256,.269),(2.37,.237,.235),(2.477,.134,.159)],lambda j,i:'Night' if not j else 'Shell','Arm'+k,.556*s,n=9)
tee.finish()

sleeve=Part('Sleeves')
for s,k in sides:
    u='Arm'+k
    v='Sleeve'+k
    weights=[v,v,v,v,{u:.14,v:.86},{u:.48,v:.52},{u:.82,v:.18},u,u,u,u]
    sleeve.loft([(1.444,.164,.172),(1.527,.19,.184),(1.599,.172,.181),(1.646,.231,.239),(1.798,.247,.249),(1.93,.264,.271),(2.042,.239,.246),(2.156,.249,.271),(2.303,.254,.266),(2.416,.214,.211),(2.489,.098,.127)],
                lambda j,i: 'Cuff' if j<2 else 'Night' if j<4 else 'Tape' if j==7 and (i if s>0 else 9-i) in [1,2,3,4] else 'Sun' if j==8 else 'Shell',
                lambda j:weights[j],.556*s,n=10)
sleeve.finish()

hood=Part('Hood')
hood.loft([(1.502,.497,.373),(1.624,.537,.395),(1.696,.593,.427),(2.111,.584,.439),(2.417,.596,.399),(2.523,.397,.339)],lambda j,i:'Fold' if j==0 else 'Shell',ch,n=12)
hood.loft([(2.054,.221,.106,-.353),(2.277,.475,.192,-.387),(2.514,.527,.24,-.323),(2.626,.445,.182,-.341)],'Fold',ch,n=9)
hood.loft([(1.637,.416,.078,.327),(1.764,.384,.091,.349),(1.912,.252,.069,.389)],'Fold',ch,n=8)
for s,k in sides:
    hood.tube(sidepoints([(.09,2.501,.336),(.421,2.54,.134),(.457,2.532,-.244),(0,2.542,-.463)],s),.109,'Shell',ch)
    hood.tube(sidepoints([(.134,2.5,.414),(.173,2.323,.453),(.182,2.113,.461)],s),.016,'Tape',ch)
    hood.tube(sidepoints([(.178,2.135,.461),(.189,2.071,.461)],s),.021,'Night',ch)
    hood.tube(sidepoints([(.05,1.662,.422),(.262,1.702,.371),(.391,1.829,.294)],s),.024,'Fold',ch,5)
    hood.tube(sidepoints([(.237,1.822,.411),(.357,1.974,.349)],s),.029,'Sun',ch,5)
chevron(hood,.008,2.246,.454,.095,ch,'Tape')
hood.finish()


pants=Part('Cargos')
pants.loft([(1.213,.307,.251),(1.419,.505,.336),(1.616,.468,.321),(1.727,.433,.273)],'Twill','Pelvis',n=12)
pockets=Part('Pockets')
shoes=Part('Runners')
feet=Part('Paws')
for s,k in sides:
    x=.285*s
    thigh='Thigh'+k
    shin='Shin'+k
    foot='Foot'+k
    feet.loft([(0,.192,.25,.082),(.057,.234,.296,.107),(.156,.228,.282,.117),(.266,.171,.19,.021),(.39,.119,.13)],'Espresso',foot,x,8)
    for i in [-1,0,1]:
        feet.gem((x+.139*i,.094,.341-.043*abs(i)),(.093,.093,.119),'Cocoa',foot,7)
    weights=[shin,shin,shin,shin,shin,shin,{shin:.71,thigh:.29},{shin:.46,thigh:.54},{shin:.1,thigh:.9},thigh,thigh,thigh]
    pants.loft([(.182,.111,.108),(.428,.119,.122),(.512,.126,.133),(.551,.143,.149),(.655,.177,.169),(.713,.23,.234),(.791,.285,.269),(.916,.295,.286),(1.072,.313,.294),(1.272,.311,.313),(1.482,.307,.325),(1.632,.182,.194)],
          lambda j,i:'Contrast' if j==6 and i==(1 if s>0 else 7) else ['Shin','Tape','Contrast','Cuff','Cuff','Night','Twill','Twill','Twill','Twill','Twill'][j],
          lambda j:weights[j],x,n=9)
    pockets.loft([(1.014,.141,.064,.186,s*.165),(1.077,.177,.088,.202,s*.155),(1.322,.17,.08,.223,s*.147)],'Night',thigh,x,7)
    pockets.patch(sidepoints([(.257,1.31,.282),(.611,1.362,.181),(.602,1.22,.257),(.393,1.13,.345),(.278,1.194,.322)],s),'Flap',thigh)
    pockets.gem((s*.401,1.189,.341),(.026,.028,.043),'Zip',thigh,6)
    # Reflective tab under the flap.
    pockets.tube([(x+s*.21,1.115,.296),(x+s*.25,1.133,.268)],.012,'Tape',thigh,4)
    # Custom last, broad toe box and segmented wraparound sole.
    profile=[(0,.622),(.212,.597),(.321,.447),(.313,.147),(.266,-.12),(.262,-.304),(.177,-.401),(0,-.418),(-.177,-.401),(-.262,-.304),(-.266,-.12),(-.313,.147),(-.321,.447),(-.212,.597)]
    sections=[]
    for y,scale,shift in [(0,.948,0),(.061,1,0),(.137,.984,0),(.183,.961,-.01),(.261,.908,-.012),(.361,.842,-.051),(.479,.783,-.082)]:
        row=[]
        for i,(dx,dz) in enumerate(profile):
            stride=.68 if y>.45 and dz>0 else .859 if y>.32 and dz>0 else scale
            tilt=max(0,dz-.11)*(.18 if y>.3 else .069 if y>.15 else 0)
            row.append(shoes.vert((x+dx*scale,y-tilt,dz*stride+shift),foot))
        sections.append(row)
    def sneaker(j,i):
        if j==0: return 'Contrast'
        if j==1: return 'Sole'
        if j==2: return 'Welt' if i in [3,4,9,10] else 'Sole'
        if i in [0,1,12,13]: return 'Sole' if j==3 else 'Mesh'
        if i in [3,10]: return 'Shoe'
        return 'Night' if j==4 else 'Carbon'
    shoes.join(sections,sneaker,facets=True)
    shoes.loft([(.329,.159,.074,.209),(.553,.149,.112,.131),(.605,.129,.077,.112)],'Shoe',foot,x,7)
    shoes.loft([(.374,.086,.046,-.332),(.537,.063,.029,-.355)],'Shoe',foot,x,6)
    for i in range(3):
        y=.458-i*.058
        z=.257+i*.091
        shoes.tube([(x-.195,y-.06,z-.044),(x-.127,y,z),(x+.109,y+.008,z),(x+.19,y-.049,z-.023)],.029,'Laces',foot,n=5)
    for flank in [-1,1]:
        shoes.tube([(x+flank*.279,.209,.277),(x+flank*.284,.256,.17),(x+flank*.26,.298,.117)],.019,'Welt',foot,5)
        shoes.tube([(x+flank*.267,.137,-.127),(x+flank*.293,.095,.044),(x+flank*.275,.069,.156)],.024,'Contrast',foot,5)
        shoes.tube([(x+flank*.218,.373,-.223),(x+flank*.207,.421,-.135),(x+flank*.227,.409,-.034)],.02,'Shoe',foot,5)
    shoes.tube([(x+s*.278,.143,.153),(x+s*.293,.304,.101),(x+s*.223,.41,-.059)],.036,'Shoe',foot,4)
pants.finish()
pockets.finish()
shoes.finish()
feet.finish()

# Reusable actions. Author in local space relative to the neutral rig.
# The runtime blends their secondary motion with its planted foot solver.
def animate(name, keys):
    rig.animation_data_create()
    action = bpy.data.actions.new(name)
    rig.animation_data.action = action
    for target, values in keys.items():
        pose = rig.pose.bones[target]
        pose.rotation_mode = 'QUATERNION'
        for frame, angles in values:
            quat = Quaternion()
            for axis, angle in zip([(1,0,0),(0,1,0),(0,0,1)],angles):
                quat = quat @ Quaternion(axis,math.radians(angle))
            pose.rotation_quaternion = quat
            pose.keyframe_insert(data_path='rotation_quaternion',frame=frame-1,group=target)
        pose.rotation_quaternion = Quaternion()
    action.use_fake_user = True
    rig.animation_data.action = None


def beats(frames, *values):
    return list(zip(frames, values, strict=True))


z=(0,0,0)
f=[1,10,22,32,49,61,73]
animate('Scout',dict(
    Skull=beats(f,z,(2,-5,1),(-7,18,-9),(-5,17,-8),(-2,9,-6),(1,-2,1),z),
    EarL=beats(f,z,z,(7,2,16),(-4,-2,-8),(1,0,-1),z,z),
    EarR=beats(f,z,z,(-2,0,-7),(4,2,9),(3,0,-2),z,z),
    Tip=beats(f,z,z,(0,-6,9),(0,-16,11),(0,-9,4),(0,2,-3),z)))
f=[1,9,20,30,40,50,60,70,82,92]
animate('Sidebeat',dict(
    Chest=beats(f,z,(6,-4,4),(-4,19,-9),(6,2,0),(-3,-17,9),(7,-4,1),(-5,18,-11),(4,-4,2),(-2,-7,4),z),
    Skull=beats(f,z,(4,2,-1),(-9,-12,4),(8,3,2),(-7,14,-4),(6,6,-3),(-7,-16,6),(4,-1,0),(1,4,-3),z),
    Curl=beats(f,z,z,(3,-8,8),(-4,11,-8),(4,17,-9),(4,-2,2),(4,-15,11),(0,-6,8),z,z),
    EarR=beats(f,z,z,(0,0,11),z,(0,0,-13),z,(0,0,14),z,z,z)))
f=[1,7,18,29,39,55,66]
animate('Nod',dict(
    Chest=beats(f,z,(-3,0,0),(6,7,-4),(2,6,-2),(-4,0,0),(1,0,0),z),
    Skull=beats(f,z,(-2,1,3),(16,-4,-4),(5,0,0),(-9,0,3),(2,0,-1),z),
    EarL=beats(f,z,(0,0,2),(0,0,12),(0,0,4),(0,0,-9),z,z),
    Tip=beats(f,z,(0,0,2),(0,-5,9),(0,-14,8),(0,2,-6),(0,4,-4),z)))
sc.frame_start=0
sc.frame_end=91
rig.animation_data.action=bpy.data.actions['Scout']
sc.frame_set(0)
bpy.ops.object.select_all(action='DESELECT')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            view=area.spaces.active
            view.overlay.show_overlays=False
            view.shading.color_type='MATERIAL'
            view.shading.show_cavity=True
            view.shading.show_specular_highlight=False
            view.region_3d.view_distance=6.7
            view.region_3d.view_location=(-.3,0,2)
            view.region_3d.view_rotation=Quaternion((1,0,0),1.51) @ Quaternion((0,1,0),-.35)
            view.region_3d.view_perspective='ORTHO'
for name in ['Shirt','Hood','Wink','Laugh','Paws','Headset','Band','Flight','Tux','Brush','Grin','Purr','Squint']:
    bpy.data.objects[name].hide_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'art/riff/Riff.blend'),compress=True)
