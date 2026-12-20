"""Fit two canine portraits to the street rig's skull and expression channels.

The moving muzzle replaces a cut-out in the skull. The inside of the lips,
the jowls and the chin are one set of posed surfaces, so even a broad smile
has depth in profile and cannot disappear inside a rigid cheek.
"""
from math import cos, sin, pi
from mathutils import Vector


def skull_half(face, cage, colors, side, tufts=()):
    rows = []
    for j,row in enumerate(cage):
        rows.append([None if j in (1,2) and i<2 or j==4 and i==2 else
                     face.vert((side*x, y, z), 'Skull') for i,(x,y,z) in enumerate(row)])
    for j in range(len(rows)-1):
        for i in range(len(rows[j])-1):
            # The smile, recessed eye socket and the roots of the
            # sideburns will use the open edges of this same surface.
            if (j < 3 and i < 2) or (j in (3,4) and i in (1,2)) or (j,i) in tufts:
                continue
            q = [rows[j][i], rows[j][i+1], rows[j+1][i+1], rows[j+1][i]][::side]
            if (i+j)%2:
                q = q[1:]+q[:1]
            face.face(q[:3], colors[j][i])
            face.face([q[0], q[2], q[3]], colors[j][i])
    face.face(rows[0][::-side], colors[0][1])
    face.face(rows[-1][::side], colors[-1][0])
    return rows


def cheek_folds(face, rows, side, locks):
    """Turn selected scalp panels into swept, faceted locks of fur."""
    for (j,i), (tip, colors) in locks.items():
        root = [rows[j][i], rows[j][i+1], rows[j+1][i+1], rows[j+1][i]]
        point = face.vert((side*tip[0], *tip[1:]), 'Skull')
        for a,b,col in zip(root, root[1:]+root[:1], colors):
            face.face([a,b,point][::side], col)


def expression_keys(face):
    """Lift outer cheeks and jowl fur. Keep the sewn-in muzzle border fixed."""
    obj = face.finish()
    obj.shape_key_add(name='Basis')
    for name in ['Cheek', 'Chin']:
        key = obj.shape_key_add(name=name, from_mix=False)
        for i,v in enumerate(key.data):
            if face.weights[i] != {'Skull':1.}:
                continue
            x,d,y = v.co
            outer = min(1,max(0,(abs(x)-.51)/.2))
            if name == 'Cheek' and d < .14:
                weight = outer*max(0,1-abs(y-3.005)/.198)
                v.co.z += .039*weight
                v.co.y -= .025*weight
            if name == 'Chin' and y < 2.92:
                v.co.z -= .028*outer*min(1,(2.92-y)/.164)


def muzzle(Part, keyed_part, shade_layer, species, cage, *, cheek, highlight,
           chin, bridge, width, reach, height, lift, grin, length, freckle=None,
           tongue_color='Tongue', fang=True):
    """Build the lower face directly between four rows of the skull cage.

    The outer seams stay on Skull, while the inner lip receives Jaw rotation.
    All expression poses keep the same vertex indices and join at the corners.
    """
    count = 12

    def sculpt(Open=0, Smirk=0, Purse=0):
        part = Part(species+'Smile')
        for s in (-1,1):
            def point(p, w='Skull'):
                return part.vert((s*p[0], *p[1:]), w)

            def tri(a,b,c,material):
                part.face([a,b,c][::s], material)

            def strip(top, bottom, color):
                for i in range(len(top)-1):
                    a,b,c,d = top[i],bottom[i],bottom[i+1],top[i+1]
                    if a != b:
                        tri(a,b,c,color)
                    if d != c:
                        tri(a,c,d,color)

            radius = width*(1-.28*Purse+.035*Smirk)
            arc = (lift + (.03 if s<0 else .009)*Smirk)*(1-.69*Purse)
            close = grin*(1-.84*Purse)
            lips, jaw, pad, ridge, jowl, shelf = [],[],[],[],[],[]
            upper, lower, cushion = [],[],[]
            for i in range(count+1):
                t = i/count
                x = t*radius
                y = height+arc*t**2.23+.022*max(0,1-2.7*t)+Open*(.006+.006*t)
                z = reach-(reach-.614)*t**1.82+.022*Purse+.012*Smirk*t
                gap = (1-t*t)**1.27
                top = (x,y,z)
                bottom = (x, y-(.017+close+length*Open)*gap,
                          z-(.008+.41*close+.079*Open)*gap)
                upper.append(top)
                lower.append(bottom)
                lips.append(point(top,'Jaw'))
                jaw.append(point(bottom,'Jaw') if i<count else lips[-1])
                # The upper muzzle swells towards the nose. Underneath,
                # only the soft jowls travel with the opening lower lip.
                p = (x+.044*t, y+.067-.035*t, z+.02-.044*t)
                cushion.append(p)
                pad.append(point(p))
                ridge.append(point((.403*t, 3.058-.028*t, reach-.014-(reach-.566)*t**1.56)))
                jowl.append(point((x+.031*t, bottom[1]-.037-.008*t, bottom[2]-.032-.044*t)))
                if i%3==0:
                    shelf.append(point((.328*t, 2.752+.066*t-(.055*Open+.38*close)*(1-t),
                                        reach-.237-.219*t**1.48-.029*Open*(1-t))))

            strip(ridge, pad, bridge)
            strip(pad, lips, highlight)
            strip(lips, jaw, 'Lip')
            strip(jaw, jowl, cheek)
            # Step down from the finely curved lip to four broad planes
            # on the chin. A one-to-one strip leaves a sawtooth shadow.
            for n in range(4):
                i = 3*n
                tri(jowl[i],shelf[n],jowl[i+1],chin)
                tri(jowl[i+1],shelf[n],shelf[n+1],chin)
                tri(jowl[i+1],shelf[n+1],jowl[i+2],chin)
                tri(jowl[i+2],shelf[n+1],jowl[i+3],chin)
            # Fit the seams exactly to the source cage without introducing
            # additional vertices along the boundary of the opening.
            forehead = [point(p) for p in cage[3][:3]]
            base = [point(p) for p in cage[0][:3]]
            for i in range(count):
                tri(forehead[0 if i<2 else 1 if i<8 else 2], ridge[i], ridge[i+1], bridge)
            for i in range(4):
                tri(base[(0,1,1,2)[i]],shelf[i+1],shelf[i],chin)
            for n in (0,1):
                tri(forehead[n], ridge[[2,8][n]], forehead[n+1], bridge)
                tri(base[n], base[n+1], shelf[1+2*n], chin)
            side = [point(cage[j][2]) for j in (1,2)]
            tri(forehead[2],ridge[-1],side[1],bridge)
            tri(ridge[-1],pad[-1],side[1],bridge)
            tri(pad[-1],lips[-1],side[1],cheek)
            tri(lips[-1],jowl[-1],side[1],cheek)
            tri(jowl[-1],side[0],side[1],cheek)
            tri(jowl[-1],shelf[-1],side[0],chin)
            tri(shelf[-1],base[2],side[0],chin)

            # The tongue and a tiny flash of canine are embedded in the
            # mouth. Both flatten away behind the lips as they close.
            def inside(i, u, offset):
                a,b = upper[i], lower[i]
                p = [a[j]+(b[j]-a[j])*u for j in (0,1,2)]
                p[2] += offset
                return point(p, 'Jaw')

            tongue = -.003+.012*Open+.146*close
            strip([inside(i,.452+.529*(i/7)**2,tongue) for i in range(8)],
                  [inside(i,.981,tongue) for i in range(8)], tongue_color)
            if fang:
                ivory = -.003+.013*Open+.068*close
                tri(inside(6,.03,ivory),inside(7,.466,ivory),inside(8,.03,ivory),'Light')
            if freckle:
                # Follow the upper lip to keep the markings flush with
                # the curved skin through wide grins and pursed lips.
                for n,u,r in [(3,.44,.011),(5,.73,.013),(6,.3,.009)]:
                    ring = []
                    for j in range(8):
                        angle = j*pi/4
                        t = n+.28+r*cos(angle)*count/width
                        e = u+r*sin(angle)*17
                        a = int(t)
                        v = t-a
                        p = Vector(upper[a]).lerp(Vector(upper[a+1]),v)
                        q = Vector(cushion[a]).lerp(Vector(cushion[a+1]),v)
                        spot = p.lerp(q,e)
                        spot.z += .0035
                        ring.append(point(spot, {'Skull':e,'Jaw':1-e}))
                    part.face(ring[::s],freckle)
        return part
    obj = keyed_part(sculpt, ['Open','Smirk','Purse'])
    shade_layer('Head',obj.data)


def nose(face, width, center, reach, hide, highlight, nostril):
    """Bevel a heart-shaped nose pad and fold two recessed nostrils."""
    def contour(shape, indent):
        return [face.vert((width*x*shape,center+.081*y*shape,
                           reach-indent-.043*(x*shape)**2), 'Skull') for x,y in outline]
    outline = [(-.22,-.92),(0,-1),(.22,-.92),(.84,-.25),(1,.29),
               (.84,.67),(.39,.91),(0,.93),(-.39,.91),(-.84,.67),(-1,.29),(-.84,-.25)]
    rings = [contour(r,d) for r,d in [(.74,.136),(1,.05),(.92,.018),(.67,0)]]
    face.join(rings,hide,close=False,facets=True)
    face.face(rings[0][::-1], hide)
    apex = face.vert((0,center,reach),'Skull')
    for i,v in enumerate(rings[-1]):
        face.face([apex,v,rings[-1][(i+1)%len(outline)]],hide)
    for s in (-1,1):
        pts = [(width*x,center+.081*y,reach-.043*x*x-.018*max(0,(x-.64)/.2)+.004)
               for x,y in [(.323,-.064),(.421,.154),(.626,.187),(.759,.008),
                            (.647,-.143),(.516,-.131),(.319,-.349)]]
        face.patch(pts,nostril,'Skull',s)
    face.patch([(-width*.435,center+.022,reach-.002),(-width*.327,center+.036,reach),
                (-width*.054,center+.037,reach+.003),(-width*.182,center+.025,reach+.004)],
               highlight,'Skull')


def feathered_tail(part, path, width, tint, weights, squash, feathers):
    """Sweep a continuous coat around the tail, with an open fan for each
    lock of guard hairs. The tips share the next ring's joint influences.
    """
    path = [Vector(p) for p in path]
    ref = Vector((0,0,1))
    rings, tips, profile = [], {}, []
    for j, p in enumerate(path):
        tangent = (path[min(j+1,len(path)-1)]-path[max(j-1,0)]).normalized()
        up = tangent.cross(ref).normalized()
        ref = up.cross(tangent).normalized()
        ring = []
        section = []
        for i in range(12):
            angle = i*pi/6
            normal = up*sin(angle)+ref*cos(angle)*squash
            point = p+width[j]*normal
            section.append((point,normal))
            ring.append(part.vert(point,weights[j]))
        rings.append(ring)
        profile.append(section)

    for j, depth in feathers.items():
        # Sweep tips down the flank rather than spiking them away from
        # the tail. Follow the bend so the fold never doubles back.
        tips[j] = []
        for i in range(7,12):
            point, normal = profile[j][i]
            following, outside = profile[j+1][i]
            t = .92-.16*abs(i-9)
            v = point.lerp(following,t)
            v += normal.lerp(outside,t)*(depth*(1-.35*abs(i-9)))
            tips[j].append(part.vert(v,weights[j+1]))

    part.face(rings[0][::-1], tint(0,0))
    part.face(rings[-1], tint(len(rings)-2,0))
    for j,(a,b) in enumerate(zip(rings,rings[1:])):
        for i in range(12):
            k = (i+1)%12
            color = tint(j,i)
            if j in tips and 7<=i<11:
                tip, following = tips[j][i-7:i-5]
                part.face([a[i],a[k],following,tip],color)
                part.face([b[k],b[i],tip,following],tint(j,6))
                if i==7:
                    part.face([a[i],tip,b[i]],color)
                if i==10:
                    part.face([a[k],b[k],following],color)
            else:
                part.face([a[i],a[k],b[k],b[i]],color)
    part.finish()
