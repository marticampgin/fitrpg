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


sys.path.insert(0,str(Path(__file__).parent))
from construction import (xyz, linear, Part, sidepoints, keyed_part,
                          mouth, muzzle, embroidery, fit_stitches, chevron, tailor, elbow_weights)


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
    bone('Elbow'+k,(.556*s,1.932,0),'Arm'+k)
    bone('Cord'+k,(.134*s,2.50,.414),'Chest')
    bone('ZipTie'+k,(.532*s*sin(.407),1.62,.43*cos(.407)+.002),'Chest')
    bone('Sleeve'+k, (.556*s, 1.932, 0), 'Arm'+k)
    bone('Paw'+k, (.556*s, 1.482, 0), 'Sleeve'+k)
    bone('Thigh'+k, (.285*s, 1.63, 0), 'Pelvis')
    bone('Knee'+k,(.285*s,.93,0),'Thigh'+k)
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
    Lash='100c19', Velvet='302433', Dusk='292638', TuxInk='232336', Indigo='453f5a', Chalk='ffebd4', Peach='ef9478', Dust='9e5863',
    Petrol='177a80', Mint='8ce3c2', Badge='ffbc59', Laces='ffeacf', Twill='322d3b', Flap='4b4250',
    Contrast='1b1a26', Cuff='261f2a', Scarlet='d62945', Wine='781e38',
    Canvas='f8e4bf', Khaki='c39b67', Ochre='ef942c', Moss='58643e', Fir='293e35',
    Leather='90502d', Rubber='35232a', Brass='ffc058', Wash='47658b', Seam='8fa6c3',
    Raw='233450', Pond='176d7a', Lagoon='36afad',
)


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



def eyes(fur,s,k,rows,feline=False):
    """Bridge the open cheek and forehead topology to recessed, moving eyelids."""
    mask='TuxInk' if feline else 'Espresso'
    width=.187 if feline else .173
    center=.311
    mid=3.217 if feline else 3.211
    pitch=.038 if feline else .026
    top=.133 if feline else .118
    bottom=.106 if feline else .091
    steps=16

    def lens(x,y,d=0):
        # The gaze moves in this same tangent plane in expressionRig.
        z=(.548 if feline else .563)-.447*(x-center)-.324*(y-mid)
        return (s*x,y,z+d)

    def edge(i,upper):
        u=(i-steps/2)/(steps/2)
        c=max(0,1-u*u)**.695
        axis=mid+pitch*u
        return center+width*u,axis+(top if upper else -bottom)*c,u,c

    contour=[edge(i,False) for i in range(steps)]+[edge(i,True) for i in range(steps,0,-1)]
    # Walk the border of the four removed quads. Each fan terminates
    # at a vertex of the mask itself, never a disc laid over the face.
    corners=[rows[4][1],rows[3][1],rows[3][2],rows[3][3],rows[4][3],
             rows[5][3],rows[5][2],rows[5][1],rows[4][1]]
    cuts=[0,3,11,15,16,19,23,29,32]
    socket=[]
    for size,depth in [(1.072,.026),(1,.0155),(.99,-.007)]:
        socket.append([fur.vert(lens(center+(x-center)*size,mid+(y-mid)*size,depth),'Skull')
                       for x,y,u,c in contour])
    for n,(a,b) in enumerate(zip(cuts,cuts[1:])):
        pivot=(a+b)//2
        for i in range(a,b):
            corner=corners[n if i<pivot else n+1]
            fur.face([corner,socket[0][(i+1)%32],socket[0][i]][::s],mask)
        fur.face([corners[n],corners[n+1],socket[0][pivot]][::s],mask)
    fur.join([ring[::-s] for ring in socket],lambda j,i:mask if j==0 else 'Lash',close=False)
    fur.panel([lens(x,y) for x,y,u,c in contour[::s]],'Mint' if feline else 'Light','Skull')

    # Center both pupils on one point, biased slightly toward the viewer.
    # An oversized iris stays behind the lash throughout the blink.
    x=center-.011-s*.021
    base=mid+.008
    rings=[(.102,.112,'Petrol',.003,0,0),(.066,.099,'Coal',.006,0,.006)] if feline else [
        (.093,.098,'Iris',.003,0,0),(.076,.081,'Coal',.006,0,.006)]
    rings.extend([(.017,.017,'Spark',.008,-s*.032,.016),(.007,.007,'Oat',.008,s*.031,-.032)])
    for radius,height,color,depth,dx,dy in rings:
        fur.panel([lens(x+dx+radius*cos(i*pi/10),base+dy+height*sin(i*pi/10),depth)
                   for i in range(20)][::s],color,'Gaze'+k)

    def shell(Blink=0,Widen=0,Joy=0):
        eye=Part(('FelineLids' if feline else 'Lids')+k)
        b='Lid'+k
        for upper in (True,False):
            contour=[]
            for i in range(steps+1):
                x,border,u,c=edge(i,upper)
                axis=mid+pitch*u
                closed=axis-c*(.033+.43*pitch*u)
                if upper:
                    neutral=axis+c*((.093 if feline else .059)+.009*u)
                    raised=neutral+.029*c
                    meet=closed-.003*c
                else:
                    neutral=axis-c*(.094 if feline else .075)
                    raised=neutral-.006*c
                    meet=closed+.005*c
                y=neutral+Blink*(meet-neutral)+Widen*(raised-neutral)+Joy*c*.076
                # The outer edge stays welded to the socket through every
                # expression. Use one vertex at each canthus, shared by the rims.
                if i in (0,steps):
                    tip=eye.vert(lens(x,border,.0155),b)
                    contour.append([tip]*3)
                    continue
                line=(.021 if upper else .007)*c
                contour.append([eye.vert(lens(x,h,z),b) for h,z in [
                    (border,.0155),(y+(.72 if upper else -.72)*line,.015 if upper else .012),
                    (y+(-.46 if upper else .46)*line,.016 if upper else .0125)]])
            for left,right in zip(contour,contour[1:]):
                for j in range(2):
                    strip=list(dict.fromkeys([left[j],right[j],right[j+1],left[j+1]]))
                    eye.face(strip[::-s if upper else s],'Lash' if j and upper else mask)
        return eye
    keyed_part(shell,['Blink','Widen','Joy'])

    # Solid tapered brows. Bury the base below the forehead even with
    # the outer tip raised, so it remains attached in profile.
    brow = [(.151,3.368,.591),(.259,3.43,.563),(.365,3.454,.516),
            (.461,3.407,.424),(.352,3.421,.533),(.264,3.398,.571)] if feline else [
            (.147,3.332,.622),(.236,3.425,.586),(.344,3.465,.527),
            (.471,3.419,.415),(.354,3.407,.543),(.246,3.379,.596)]
    fur.join([[fur.vert((s*x,y,z+offset),'Brow'+k) for x,y,z in brow[::-s]]
              for offset in (-.106,.013)],'Indigo' if feline else 'Parchment')


# Face topology. Each row runs from the bridge to the cheek point and on
# to the back seam. The mask and brow stripes are faces in the same skin.
face = Part('Head')
sk = 'Skull'
cage = [
[(0,2.656,.239),(.146,2.687,.166),(.216,2.695,.071),(.269,2.712,-.049),(.25,2.724,-.185),(.163,2.738,-.267),(.1,2.741,-.29),(0,2.74,-.31)],
[(0,2.734,.461),(.213,2.752,.403),(.435,2.761,.261),(.652,2.803,.052),(.556,2.836,-.189),(.473,2.84,-.345),(.242,2.839,-.463),(0,2.851,-.51)],
[(0,2.953,.727),(.176,2.977,.656),(.422,3.012,.507),(.917,3.031,.146),(.757,3.044,-.131),(.574,3.048,-.381),(.312,3.056,-.528),(0,3.053,-.592)],
[(0,3.101,.675),(.113,3.067,.646),(.409,3.064,.532),(.844,3.055,.191),(.728,3.089,-.175),(.599,3.139,-.349),(.294,3.164,-.547),(0,3.17,-.61)],
[(0,3.262,.585),(.084,3.253,.609),(.379,3.236,.539),(.744,3.181,.244),(.704,3.199,-.148),(.582,3.267,-.397),(.338,3.29,-.541),(0,3.292,-.623)],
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
            if j in (3,4) and i in (1,2):continue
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

    eyes(face,s,k,rings)

# Bridge, nose leather and asymmetric smile.
face.loft([(2.889,.044,.035,.61),(2.948,.135,.092,.652),(3.035,.172,.12,.645),(3.084,.07,.07,.629)],'Parchment',sk,n=8)
face.loft([(2.945,.029,.026,.791),(2.993,.087,.047,.795),(3.047,.118,.053,.778),(3.067,.077,.029,.764)],'Nose',sk,n=8)
face.gem((-.034,3.04,.826),(.026,.01,.006),'Oat',sk)
face.tube([(0,2.961,.79),(-.012,2.926,.769),(-.003,2.893,.739)],[.006,.009,.009],'Cocoa',sk)
muzzle(face)
mouth()

hair=Part('Fringe')
for x,y,l,ang in [(-.124,3.612,.18,-.21),(.075,3.588,.282,.127),(.241,3.635,.231,.137)]:
    hair.loft([(y-l,.006,.008,.614,x+ang),(y-.097,.116,.063,.527,x+ang*.35),(y,.151,.117,.394,x),(y+.1,.071,.061,.302,x)],lambda j,i: ['Fawn','Tuft','Oat','Oat','Tuft','Fawn'][i],sk,n=6)
hair.finish()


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
for s,k in sides:
    shell=[
        [(0,2.658,.206),(.129,2.674,.161),(.223,2.692,.051),(.256,2.703,-.023),(.152,2.705,-.189),(0,2.726,-.244)],
        [(0,2.748,.473),(.147,2.758,.438),(.329,2.791,.342),(.457,2.817,.062),(.386,2.806,-.277),(0,2.802,-.432)],
        [(0,2.954,.669),(.184,2.96,.622),(.399,2.993,.491),(.681,3.032,.11),(.516,3.002,-.328),(0,2.999,-.543)],
        [(0,3.126,.641),(.086,3.07,.63),(.418,3.078,.507),(.708,3.164,.036),(.567,3.189,-.374),(0,3.221,-.582)],
        [(0,3.331,.576),(.038,3.324,.57),(.446,3.331,.465),(.692,3.403,.04),(.523,3.442,-.417),(0,3.425,-.592)],
        [(0,3.522,.525),(.127,3.532,.503),(.383,3.544,.43),(.631,3.557,.041),(.465,3.562,-.374),(0,3.576,-.53)],
        [(0,3.77,.16),(.12,3.768,.127),(.192,3.757,.094),(.278,3.739,.027),(.234,3.732,-.167),(0,3.747,-.238)]
    ]
    rows=[[cat.vert(p,sk) for p in sidepoints(row,s)] for row in shell]
    for j in range(len(rows)-1):
        for i in range(5):
            if j in (3,4) and i in (1,2):continue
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

    eyes(cat,s,k,rows,True)
    for x,y,z in [(.211,3.015,.616),(.261,2.987,.588),(.197,2.965,.62)]:
        cat.gem((s*x,y,z),(.012,.012,.014),'Dust',sk,6)
cat.loft([(2.95,.014,.026,.655),(3.036,.094,.035,.657),(3.055,.052,.022,.644)],'Peach',sk,n=7)
cat.tube([(0,2.996,.675),(0,2.941,.679)],.009,'Tar',sk)
muzzle(cat)
mouth(True)
brush=Part('Brush')
brush.tube([(0,1.514,-.221),(-.244,1.328,-.483),(-.635,1.121,-.511),(-.987,1.101,-.527),(-1.215,1.262,-.528),
     (-1.29,1.618,-.502),(-1.214,1.976,-.468),(-1.214,2.164,-.435),(-1.325,2.294,-.384),(-1.484,2.316,-.327),(-1.598,2.24,-.288),(-1.61,2.179,-.265)],
     [.151,.145,.133,.122,.113,.11,.104,.112,.126,.112,.081,.031],
     lambda j,i: 'Chalk' if j>7 else 'TuxInk',
     lambda j:['Tail','Tail',{'Tail':.75,'Curl':.25},{'Tail':.52,'Curl':.48},'Curl',{'Curl':.64,'Tip':.36},{'Curl':.24,'Tip':.76}][j] if j<=6 else 'Tip',9)
brush.finish()

from pockets import tuck_paws

ch='Chest'
body=Part('Body')
arms=Part('Forearms')
thumbs={}
from physique import sculpt_body, sculpt_arms, fit_builds, grip_paws
sculpt_body(body)
for s,k in sides:
    sculpt_arms(arms,s,k)
    body.gem((.556*s,1.391,.074),(.168,.187,.134),'Espresso','Paw'+k)
    for i in range(3):
        body.gem((.556*s+(i-1)*.085,1.279,.127),(.058,.096,.073),'Coal','Paw'+k,7)
    start=len(body.points)
    body.gem((.43*s,1.407,.142),(.073,.092,.071),'Espresso','Paw'+k)
    thumbs[k]=range(start,len(body.points))
tuck_paws(body,thumbs)
grip_paws(body,thumbs,sc.objects['Body'])
arms.finish().hide_set(True)


def sleeve_panel(s,k):
    """Double cuff, gathered cloth below the elbow and a raglan cap."""
    weights=elbow_weights(k)
    rings=[
       (1.448,.169,.174),(1.519,.187,.186),(1.588,.179,.182),
       (1.631,.217,.227),(1.718,.247,.25),(1.828,.219,.232),
       (1.932,.221,.236),(2.026,.218,.221),(2.092,.236,.253),
       (2.172,.25,.259),(2.313,.254,.268),(2.44,.239,.237),(2.54,.122,.133)]
    def fabric(j,i):
        if j<2:return 'Cuff'
        if j<4:return 'Night'
        if j==9 and (i if s>0 else 9-i) in [1,2,3,4]:return 'Tape'
        return 'Sun' if j==10 else 'Shell'
    section=[]
    offset=[0]*11+[-.022,-.081]
    for j,(y,w,depth) in enumerate(rings):
        row=[]
        for i in range(10):
            a=2*pi*i/10
            # Stagger the seam as it goes round the arm to avoid a pipe-like crease.
            tilt=.031*sin(a*2+.48*j) if 4<=j<=8 else 0
            row.append(sleeve.vert((s*(.556+offset[j])+w*sin(a),y+s*tilt,depth*cos(a)),weights[j]))
        section.append(row)
    sleeve.join(section,fabric,facets=True)


def cable(part,k,s,top,end,jacket):
    # Both the tape and its ferrule use the same local pivot.
    layer=('ZipTie' if jacket else 'Cord')+k
    start=V(top)
    tip=V(end)
    middle=start.lerp(tip,.57)+V((s*.005,0,.017))
    part.tube([start,middle,tip],.021 if jacket else .016,'Tape',layer,5)
    part.tube([tip,tip+V((.004*s,-.067,.006))],.027 if jacket else .021,'Shell' if jacket else 'Night',layer,5)

# Open windbreaker. The front opening and its zipper are actual garment
# edges. The outer shoulder gussets share their weights with the sleeves.
jacket = Part('Windbreaker')
jacket.loft([(1.513,.456,.339),(1.635,.457,.364),(1.911,.465,.357),(2.32,.527,.372),(2.467,.448,.328),(2.555,.264,.251)],'Tape',ch,n=14)
jacket.loft([(2.452,.314,.273),(2.536,.319,.279)],'Welt',ch,n=12)
chevron(jacket,0,2.229,.132,ch,'Night')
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
    cable(jacket,k,s,pts[1],(s*.221,1.262,.477),True)
    # folded lapel with a contrasting inner face
    jacket.patch([(.146,2.381,.41),(.322,2.622,.336),(.526,2.674,.142),(.412,2.431,.323)],'Fold',ch,s)
    jacket.patch([(.155,2.371,.428),(.37,2.516,.394),(.526,2.674,.163),(.302,2.428,.41)],'Sun',ch,s)
chevron(jacket,-.302,2.279,.094,ch,'Light')
jacket.tube([(.244,2.308,.421),(.387,2.339,.385)],.024,'Night',ch,4)
jacket.tube([(-.162,2.349,-.392),(0,2.392,-.413),(.125,2.366,-.393)],.021,'Tape',ch,5)
tailor(jacket)

tee=Part('Shirt')
# Cut the racing stripes into the side panel so the stripe, its piping
# and the jersey knit always move as one through the Gather shape key.
panels=[]
for y,w,d,angle in [(1.521,.482,.398,.63),(1.65,.534,.396,.7),
                    (1.775,.524,.402,.88),(1.937,.52,.409,1.095),
                    (2.321,.589,.393,1.18),(2.491,.461,.328,1.18),(2.547,.299,.281,1.18)]:
    half=[.481,angle,angle+.101,angle+.154,pi/2,2*pi/3,5*pi/6]
    angles=[0,*half,pi,*[-a for a in reversed(half)]]
    panels.append([tee.vert((w*sin(a),y,d*cos(a)),ch) for a in angles])


def tee_fabric(j,i):
    side=min(i,15-i)
    if j==0:return 'Cuff'
    if j<=2 and side in (2,3):return 'Sun' if side==2 else 'Tape'
    return 'Shell'


tee.join(panels,tee_fabric,facets=True)
tee.loft([(2.453,.368,.325),(2.562,.339,.312)],'Cuff',ch)
chevron(tee,0,2.175,.241,ch,'Tape')
for s,k in sides:
    tee.loft([(2.012,.233,.251),(2.109,.256,.269),(2.37,.237,.235),(2.504,.166,.178,0,-.049*s)],
        lambda j,i:'Night' if not j else 'Shell',
        lambda j:['Arm'+k,'Arm'+k,{'Arm'+k:.89,'Chest':.11},{'Arm'+k:.48,'Chest':.52}][j],.556*s,n=9)
tailor(tee)

sleeve=Part('Sleeves')
for s,k in sides:
    sleeve_panel(s,k)
sleeve.finish()

hood=Part('Hood')
hood.loft([(1.502,.497,.373),(1.624,.537,.395),(1.696,.593,.427),(2.111,.584,.439),(2.417,.596,.399),(2.523,.397,.339)],lambda j,i:'Fold' if j==0 else 'Shell',ch,n=12)
hood.loft([(2.054,.221,.106,-.353),(2.277,.475,.192,-.387),(2.514,.527,.24,-.323),(2.626,.445,.182,-.341)],'Fold',ch,n=9)
for s,k in sides:
    hood.tube(sidepoints([(.09,2.501,.336),(.421,2.54,.134),(.457,2.532,-.244),(0,2.542,-.463)],s),.109,'Shell',ch)
    cable(hood,k,s,(.134*s,2.50,.414),(.182*s,2.134,.476),False)
chevron(hood,.008,2.246,.106,ch,'Tape')
tailor(hood)


def cargo_pocket(part,s,k):
    """Wrap the pouch, folded flap and snap around one thigh in polar coordinates."""
    joint='Thigh'+k
    angle=.853
    def point(u,y,r):
        a=angle+.578*u
        return (s*(.285+r*sin(a)),y,r*cos(a))

    def panel(rows, colors):
        # The inner edge is sunk into the trouser. The two outer creases
        # are shared by the gusset and the front panel all the way around.
        rings=[]
        for y,r,width,dip in rows:
            ring=[]
            for u,depth in [(-1,-.078),(-1,-.014),(-.91,0),(-.46,0),(0,0),
                            (.46,0),(.91,0),(1,-.014),(1,-.078)]:
                ring.append(part.vert(point(u*width,y-dip*(1-abs(u)),r+depth),joint))
            rings.append(ring[::s])
        part.join(rings,lambda j,i:colors[j] if 0<i<7 else 'Contrast',facets=True)

    panel([(1.014,.317,.804,0),(1.056,.345,.95,0),(1.259,.35,.96,0),(1.316,.326,.96,0)],
          ['Contrast','Twill','Twill'])
    panel([(1.23,.363,1,.071),(1.25,.373,1,.071),(1.343,.365,1,0),(1.361,.315,.965,0)],
          ['Contrast','Flap','Flap'])

    # Beveled fastener with a dark rim and a recessed centre.
    center=V(point(0,1.235,.369))
    tangent=V((s*cos(angle),0,-sin(angle)))
    normal=V((s*sin(angle),0,cos(angle)))
    rings=[]
    for depth,r in [(-.022,.032),(.009,.034),(.016,.026),(.017,.018)]:
        row=[]
        for i in range(10):
            a=s*2*pi*i/10
            row.append(part.vert(center+depth*normal+r*(tangent*cos(a)+V((0,sin(a),0))),joint))
        rings.append(row)
    part.join(rings,lambda j,i:['Contrast','Zip','Welt'][j])
    # Small sewn-in reflective tab, below the flap.
    part.join([[part.vert(point(u,y,r),joint) for u,y in
                [(.287,1.084),(.701,1.084),(.701,1.111),(.287,1.111)][::s]]
               for r in (.33,.357)],'Tape')


pants=Part('Cargos')
pants.loft([(1.213,.307,.251),(1.419,.505,.336),(1.616,.468,.321),(1.727,.433,.273)],'Twill','Pelvis',n=12)
pockets=Part('Pockets')
from footwear import ankle, make_shoe, make_paw
shoes=Part('Runners')
feet=Part('Paws')
for s,k in sides:
    x=.285*s
    thigh='Thigh'+k
    shin='Shin'+k
    foot='Foot'+k
    make_paw(feet,s,k)
    knee='Knee'+k
    weights=[foot,ankle(k,.06),ankle(k,.21),ankle(k,.41),ankle(k,.77),{shin:.9,knee:.1},
             {shin:.38,knee:.62},knee,{thigh:.54,knee:.46},thigh,
             {thigh:.91,'Pelvis':.09},{thigh:.58,'Pelvis':.42}]
    pants.loft([(.281,.107,.108),(.423,.113,.113),(.512,.13,.125),(.565,.146,.143),(.655,.172,.165),(.713,.23,.234),(.793,.266,.248),(.93,.277,.275),(1.072,.303,.291),(1.272,.311,.313),(1.482,.307,.325),(1.632,.182,.194)],
          lambda j,i:'Contrast' if j==6 and i==(1 if s>0 else 7) else ['Shin','Tape','Contrast','Cuff','Cuff','Night','Twill','Twill','Twill','Twill','Twill'][j],
          lambda j:weights[j],x,n=9)
    cargo_pocket(pockets,s,k)
    make_shoe(shoes,s,k)
pants.finish()
pockets.finish()
shoes.finish()
feet.finish()

# Build the modular collection against the same bind pose as the originals.
from wardrobe import make_collection
wardrobe=make_collection(Part,tailor,embroidery,chevron,elbow_weights)
from headwear import make_headwear
wardrobe.extend(make_headwear(Part))
fit_builds(sc.objects)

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
for name in ['Shirt','Hood','Paws','Headset','Band','Flight','Tux','Brush','Grin','FelineLidsL','FelineLidsR',*wardrobe]:
    bpy.data.objects[name].hide_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'art/riff/Riff.blend'),compress=True)
