"""Tailored trouser blocks, swim trunks and articulated curb links."""
from math import cos, sin, pi
from mathutils import Vector
from construction import Part, sides
from footwear import ankle
from luxe_patterns import fitted, stripes, round_threads


def waistband(part,cloth,tape,belt):
    part.loft([(1.235,.336,.258),(1.376,.475,.307),(1.512,.49,.327),
               (1.535,.498,.332),(1.616,.478,.315),(1.637,.448,.297)],
              stripes(cloth,cloth,tape,belt,tape),'Pelvis',n=16)


def trousers():
    for cuff in (False,True):
        if cuff:
            pants = Part('Chinos')
            cloth,light,trim = 'ChinoCotton','ChinoTurn','ChinoSeam'
        else:
            pants = Part('AgentPants')
            cloth,light,trim = 'AgentWool','AgentEdge','AgentShadow'
        waistband(pants,cloth,trim,'LuxeSaddle' if cuff else trim)
        for s,k in sides:
            thigh,shin,knee = 'Thigh'+k,'Shin'+k,'Knee'+k
            weights = [ankle(k,t) for t in (0,.025,.071,.167,.312,.499)]+[
                {shin:.85,knee:.15},{shin:.48,knee:.52},knee,
                {thigh:.58,knee:.42},thigh,{thigh:.91,'Pelvis':.09},{thigh:.45,'Pelvis':.55}]
            if cuff:
                # The outward turn is an actual fold with its own underside.
                profile = [(.255,.108),(.398,.134),(.518,.135),(.518,.209),
                           (.609,.207),(.615,.191),(.731,.206),(.822,.211),(.93,.212),
                           (1.067,.244),(1.241,.276),(1.436,.28),(1.61,.197)]
                angles = [0,.376,.741,1.086,1.417,1.489,1.866,2.317,2.765,
                          pi,3.55,3.93,4.32,4.712,5.105,5.498,5.89]
                seam = [4]
            else:
                # A shallow front knife pleat and a chalk stripe woven into
                # the leg, including the eased fabric around the knee.
                profile = [(.258,.106),(.346,.126),(.392,.132),(.396,.177),
                           (.433,.179),(.578,.174),(.719,.188),(.822,.196),(.93,.202),
                           (1.061,.208),(1.241,.239),(1.431,.273),(1.606,.211)]
                angles = [i*pi/8 for i in range(16)]
                lines = [i*pi/4+.158 for i in range(8)]
                angles = sorted(angles+lines+[a+.032 for a in lines])
                seam = [angles.index(a) for a in lines]
            rings = []
            for j,(y,w) in enumerate(profile):
                ring = []
                for a in angles:
                    drop = (.012 if cuff else .035)*cos(a) if j in (3,4,5) else 0
                    if cuff and j in (6,7,9):
                        drop += .009*sin(2*a+j)
                    pleat = (1-abs(sin(a)))**12
                    z = (w*(1+.057*(j==11))+.014*pleat)*cos(a)
                    ring.append(pants.vert((s*(.285+w*sin(a)),y+drop,z),weights[j]))
                rings.append(ring[::s])
            def finish(j,i):
                i = i if s>0 else (len(angles)-2-i)%len(angles)
                if j<2:
                    return 'LuxePoplin' if cuff else trim
                if j==2:
                    return trim
                if cuff and j==3:
                    return light
                if i in seam:
                    return trim if cuff else light
                return cloth
            pants.join(rings,finish,facets=True)
        obj = fitted(pants,.78,legs=True)
        if not cuff:
            round_threads(obj,light)


def board_shorts():
    shorts = Part('Boardshorts')
    cloth,light,trim = 'BoardTwill','BoardBand','BoardSide'
    waistband(shorts,cloth,light,trim)
    for s,k in sides:
        x = .285*s
        thigh,shin,knee = 'Thigh'+k,'Shin'+k,'Knee'+k
        # A visible bare ankle can continue into the slides. Keep the
        # lower leg here so the shorts also work with closed footwear.
        weights = [ankle(k,t) for t in (0,.04,.254,.49,.809,1)]+[
            {shin:.75,knee:.25},knee,{thigh:.83,knee:.17},thigh]
        shorts.loft([(.249,.102,.107),(.396,.116,.116),(.486,.124,.125),
                     (.586,.144,.146),(.649,.158,.155),(.735,.168,.17),
                     (.801,.17,.176),(.93,.175,.172),(1.086,.199,.196),(1.28,.222,.21)],
                    lambda j,i:'Espresso' if j<3 else 'Cocoa',
                    lambda j:weights[j],x,n=12)
        rows = []
        profile = [(1.046,.309),(1.069,.309),(1.102,.305),(1.151,.305),
                   (1.227,.305),(1.327,.297),(1.449,.255),(1.597,.19)]
        rises = [.024,.024,.044,.069,.079,.055,.022,.018]
        for j,(y,r) in enumerate(profile):
            row = []
            for i in range(16):
                a = i*pi/8
                rise = rises[j]*sin(a)
                weight = thigh if j<6 else {thigh:.82,'Pelvis':.18} if j==6 else {thigh:.41,'Pelvis':.59}
                row.append(shorts.vert((s*(.285+r*sin(a)),y+rise,r*cos(a)),weight))
            rows.append(row[::s])
        def dye(j,i):
            i = i if s>0 else (14-i)%16
            if j==0:
                return 'LuxeCanvas'
            if i in (3,4):
                return trim
            if j==2:
                return light
            if j==3:
                return 'LuxeCanvas'
            return cloth
        shorts.join(rows,dye,facets=True)
    fitted(shorts,.8,legs=True)


def chain():
    piece = Part('Chains')
    bone = 'ThighR'
    steel, shine, shade = 'ChainAlloy','ChainFace','ChainSide'

    def link(center,along,across,length,radius,gauge):
        loops = []
        normal = along.cross(across).normalized()
        for i in range(10):
            a = i*pi/5
            p = center+along*(length*cos(a))+across*(radius*sin(a))
            radial = (along*(radius*cos(a))+across*(length*sin(a))).normalized()
            ring = [piece.vert(p+gauge*(normal*cos(k*pi/2)+radial*sin(k*pi/2)),bone)
                    for k in range(4)]
            loops.append(ring)
        piece.join(loops+[loops[0]],lambda j,i:[shine,steel,shade,steel][i],False)

    def hook(u):
        a = -.239+1.434*u
        return Vector((.285+.314*sin(a),1.416-.038*u,.319*cos(a)))
    for u in (0,1):
        # A folded strap continues into the thigh on both the loose
        # cargo and the close-fitting trouser. The rivet faces outward.
        center = hook(u)
        a = -.239+1.434*u
        axis = Vector((sin(a),0,cos(a)))
        tangent = Vector((cos(a),0,-sin(a)))
        loops = []
        for depth,w in [(-.112,.045),(.008,.045),(.019,.032),(.027,.024)]:
            row = []
            for i in range(8):
                p = center + axis*depth + tangent*(w*cos(i*pi/4))
                p.y += .017 + w*sin(i*pi/4)*(1.43 if depth<=.008 else 1)
                row.append(piece.vert(p,bone))
            loops.append(row)
        piece.join(loops,stripes('LuxeRubber',shade,shine))
    # Each link passes through the preceding one. Space their centres
    # by distance along the curve to keep the chain tight at both ends.
    for sag,count,lift in [(.254,16,.049),(.156,14,.034)]:
        points = []
        distances = [0]
        for i in range(101):
            u = i/100
            a = -.239+1.434*u
            delta = 4*u*(1-u)
            p = hook(u)+Vector((lift*sin(a),-sag,lift*cos(a)))*delta
            if i:
                distances.append(distances[-1]+(p-points[-1]).length)
            points.append(p)
        for i in range(count):
            distance = (i+.5)*distances[-1]/count
            j = next(j for j,d in enumerate(distances) if d>=distance)
            p = points[j-1].lerp(points[j],(distance-distances[j-1])/(distances[j]-distances[j-1]))
            tangent = (points[j]-points[j-1]).normalized()
            normal = Vector((p.x-.285,0,p.z)).normalized()
            side = tangent.cross(normal).normalized()
            normal = side.cross(tangent).normalized()
            across = (side+.42*normal if i%2 else normal-.42*side).normalized()
            # Keep the linked wire continuous in the smallest in-app view.
            link(p,tangent,across,.032,.021,.0138)
    round_threads(fitted(piece,.78,legs=True),steel,shine,shade)
