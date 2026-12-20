"""Pepstep lasts and soles. Local coordinates are relative to the foot centre,
with Y measured up from the floor. All uppers are sewn onto the same profiles
as the soles. The socket and the top of the ankle share a gradual skin blend.
"""
from math import cos, sin, pi


def ankle(k, shin):
    """Proportion of the shin in an otherwise rigid shoe or sock ring."""
    if shin <= 0:
        return 'Foot' + k
    if shin >= 1:
        return 'Shin' + k
    return {'Foot' + k: 1 - shin, 'Shin' + k: shin}


def make_paw(part, s, k):
    """Three toes formed in the same surface as the instep."""
    x = s * .285
    foot = 'Foot' + k
    # Rings start on the tip of the centre toe. At the instep the clefts
    # disappear so all three toe ridges blend into a single foot.
    toes = [(0,.466),(.049,.456),(.075,.421),(.081,.376),
            (.101,.418),(.155,.419),(.205,.382),(.229,.325),
            (.225,.163),(.198,.004),(.182,-.104),(.127,-.17),(0,-.196)]
    instep = [(0,.369),(.044,.358),(.059,.341),(.083,.32),
              (.107,.314),(.145,.294),(.161,.258),(.183,.209),
              (.177,.11),(.174,-.005),(.165,-.095),(.117,-.162),(0,-.183)]
    rings=[]
    for y,scale,blend in [(.006,.942,0),(.054,1,0),(.125,.986,.05),
                          (.157,.96,.26),(.204,1,1)]:
        side=[]
        for i,((w,z),(u,d)) in enumerate(zip(toes,instep)):
            dip = .035 if i==3 else .018 if i in (2,4,6) else 0
            side.append(((w+(u-w)*blend)*scale,y-dip*(1-blend)*min(1,y/.12),
                         (z+(d-z)*blend)*scale))
        rings.append([part.vert((x+w,h,z),foot) for w,h,z in
                      side+[(-w,h,z) for w,h,z in side[-2:0:-1]]])
    # Keep the rear edge nearly vertical. An evenly spaced upper ring
    # would twist the denser toe loops round the side of the instep.
    angles=[0,.18,.27,.39,.54,.73,.92,1.14,1.47,1.79,2.12,2.57,pi]
    for y,w,d,z in [(.27,.16,.209,.029),(.39,.118,.123,.002)]:
        rings.append([part.vert((x+w*sin(a),y,z+d*cos(a)),foot)
                      for a in angles+[-a for a in angles[-2:0:-1]]])
    def tones(j,i):
        i=min(i,23-i)
        if j==0 or (i<7 and j<3): return 'Cocoa'
        return 'Espresso'
    part.join(rings,tones,facets=True)
    # Soft pads are visible in a seated pose. The flat bottom of each pad
    # is also sampled by the same sole-contact code as the laced shoes.
    for dx,z,w,d in [(0,.061,.149,.153),(0,.343,.05,.071),
                     (-.135,.3,.049,.062),(.135,.3,.049,.062)]:
        part.loft([(0,w*.84,d*.84,z),(.005,w,d,z),(.019,w*.98,d*.98,z)],
                  'Coal',foot,x+dx,8)


def make_shoe(part, s, k):
    high = part.name == 'Courts'
    boot = part.name == 'Hikers'
    x = s * .285
    foot = 'Foot' + k

    # Each row begins at the toe and runs clockwise in plan. Use separate
    # widths at the ball, waist and heel. The top rows become an ankle socket.
    rings = []
    profiles = []
    def row(points, blend=0):
        half = [(w, y, z) for w, y, z in points]
        complete = half + [(-w, y, z) for w, y, z in half[-2:0:-1]]
        weights = ankle(k, blend)
        ring = [part.vert((x+w, y, z), weights) for w, y, z in complete]
        rings.append(ring)
        profiles.append((complete, blend))

    # The outer tread stays inside the two pivots at x = ±.285. This also
    # keeps the game's half-mesh floor sampler from borrowing the other foot.
    if boot:
        outline = [(0,.603),(.174,.577),(.258,.493),(.277,.293),(.254,.093),
                   (.245,-.118),(.221,-.252),(.148,-.327),(0,-.344)]
        bands = [(.0,.935,.966),(.044,1,1),(.101,.997,.995),(.144,.964,.969),
                 (.161,.976,.975),(.207,.94,.948)]
        rocker = [.017,.011,0,0,.013,0,0,.003,.008]
    elif high:
        outline = [(0,.593),(.147,.568),(.235,.494),(.262,.292),(.238,.095),
                   (.226,-.104),(.205,-.239),(.132,-.311),(0,-.337)]
        bands = [(0,.961,.987),(.036,1,1),(.112,1,.999),(.129,.987,.992),
                 (.146,.952,.975)]
        rocker = [.012,.008,0,0,.003,0,0,.001,.005]
    else:
        outline = [(0,.6),(.142,.573),(.242,.482),(.271,.291),(.237,.081),
                   (.24,-.117),(.204,-.258),(.131,-.333),(0,-.353)]
        bands = [(0,.938,.961),(.045,1,1),(.126,1.008,.995),(.151,.961,.977),
                 (.178,.963,.973)]
        rocker = [.024,.018,.002,0,.012,0,0,.008,.01]
    for j,(h, width, length) in enumerate(bands):
        row([(w*width,h+rocker[i]*(.6 if j==0 else 1),z*length)
             for i,(w,z) in enumerate(outline)])

    if boot:
        row([(0,.303,.546),(.146,.294,.533),(.22,.269,.457),(.251,.246,.31),
             (.24,.271,.093),(.225,.278,-.119),(.206,.273,-.24),(.133,.271,-.304),(0,.269,-.315)])
        row([(0,.348,.469),(.157,.342,.445),(.192,.331,.392),(.24,.337,.275),
             (.219,.338,.104),(.209,.347,-.075),(.199,.338,-.218),(.139,.336,-.273),(0,.338,-.294)])
        row([(0,.48,.305),(.143,.462,.29),(.173,.44,.255),(.213,.421,.209),
             (.214,.436,.075),(.201,.423,-.049),(.189,.424,-.154),(.126,.438,-.233),(0,.453,-.26)],.08)
        row([(0,.565,.24),(.126,.545,.227),(.152,.513,.206),(.189,.506,.16),
             (.207,.492,.044),(.209,.499,-.065),(.176,.5,-.149),(.116,.51,-.189),(0,.52,-.213)],.22)
        row([(0,.623,.217),(.133,.612,.205),(.162,.568,.189),(.205,.554,.136),
             (.23,.545,.028),(.219,.554,-.071),(.198,.56,-.142),(.119,.574,-.198),(0,.58,-.221)],.32)
        row([(0,.644,.187),(.112,.637,.179),(.159,.608,.15),(.206,.591,.093),
             (.22,.589,.016),(.204,.591,-.062),(.171,.6,-.119),(.114,.618,-.173),(0,.625,-.2)],.42)
    elif high:
        row([(0,.229,.568),(.139,.22,.547),(.224,.213,.449),(.242,.211,.308),
             (.219,.205,.135),(.223,.263,-.094),(.18,.245,-.231),(.125,.232,-.288),(0,.23,-.304)])
        row([(0,.283,.491),(.149,.278,.476),(.191,.273,.41),(.233,.265,.255),
             (.208,.28,.118),(.21,.341,-.087),(.181,.312,-.205),(.115,.299,-.272),(0,.301,-.291)])
        row([(0,.424,.298),(.137,.407,.286),(.174,.386,.262),(.198,.356,.188),
             (.208,.33,.079),(.208,.391,-.047),(.179,.382,-.165),(.115,.372,-.226),(0,.373,-.246)],.04)
        row([(0,.543,.208),(.12,.522,.201),(.149,.477,.194),(.192,.454,.13),
             (.206,.43,.037),(.21,.48,-.058),(.17,.48,-.132),(.11,.459,-.192),(0,.461,-.209)],.13)
        row([(0,.593,.191),(.124,.577,.182),(.149,.537,.165),(.194,.534,.107),
             (.22,.518,.019),(.209,.549,-.054),(.172,.542,-.13),(.112,.531,-.186),(0,.52,-.21)],.25)
        row([(0,.613,.177),(.126,.594,.161),(.148,.573,.147),(.185,.552,.102),
             (.206,.542,.023),(.196,.574,-.045),(.163,.578,-.119),(.11,.563,-.17),(0,.554,-.189)],.31)
    else:
        row([(0,.258,.543),(.138,.251,.51),(.218,.24,.438),(.25,.212,.277),
             (.213,.229,.117),(.214,.245,-.093),(.18,.243,-.231),(.119,.24,-.296),(0,.248,-.31)])
        row([(0,.304,.432),(.14,.293,.407),(.184,.287,.352),(.217,.303,.273),
             (.202,.285,.108),(.211,.312,-.096),(.183,.298,-.192),(.119,.315,-.263),(0,.325,-.289)])
        row([(0,.413,.264),(.134,.399,.249),(.164,.373,.208),(.191,.394,.156),
             (.2,.347,.071),(.194,.362,-.076),(.174,.359,-.168),(.105,.373,-.222),(0,.384,-.25)])
        row([(0,.525,.189),(.119,.5,.176),(.148,.467,.155),(.17,.414,.109),
             (.205,.392,.034),(.199,.403,-.062),(.152,.412,-.132),(.104,.436,-.186),(0,.448,-.202)],.05)
        row([(0,.55,.175),(.116,.526,.158),(.141,.493,.13),(.175,.44,.09),
             (.196,.423,.018),(.183,.435,-.055),(.15,.447,-.118),(.103,.469,-.166),(0,.49,-.191)],.12)

    material = {
        'Runners': [
            ['Contrast']*3+['Sole']+['Contrast']*4,
            ['Sole']*8,
            ['Sole']*4+['Contrast']*2+['Sole']*2,
            ['Sole']*2+['Mesh']*2+['Contrast']*4,
            ['Mesh']*3+['Contrast']*2+['Shoe']*3,
            ['Mesh']*2+['Contrast','Mesh','Mesh','Contrast','Shoe','Shoe'],
            ['Contrast','Shoe','Shoe','Mesh','Mesh','Contrast','Contrast','Contrast'],
            ['Shoe','Shoe','Contrast','Contrast','Contrast','Mesh','Mesh','Mesh'],
            ['Shoe']*2+['Contrast']*6,
        ],
        'Courts': [
            ['Wine']*8, ['Sole']*8, ['Canvas']*8, ['Sole']*8,
            ['Scarlet']*3+['Canvas']*2+['Scarlet']*3,
            ['Canvas','Canvas','Scarlet','Canvas','Canvas','Scarlet','Wine','Wine'],
            ['Scarlet','Scarlet','Scarlet','Scarlet','Scarlet','Scarlet','Canvas','Canvas'],
            ['Scarlet','Scarlet','Wine','Canvas','Canvas','Canvas','Wine','Wine'],
            ['Scarlet']*8, ['Wine']*2+['Night']*6,
        ],
        'Hikers': [
            ['Rubber']*8, ['Rubber']*8, ['Khaki']*8, ['Leather']*8, ['Rubber']*8,
            ['Rubber']*2+['Leather']*6,
            ['Khaki']*5+['Leather']*3,
            ['Leather']*2+['Khaki']*4+['Leather']*2,
            ['Leather','Leather','Leather','Khaki','Khaki','Leather','Leather','Leather'],
            ['Leather']*8, ['Leather']*2+['Rubber']*6,
        ],
    }[part.name]
    # Fold the edge of the opening inward around the sock. The last ring
    # lies entirely inside the shaft and seals it during ankle flexion.
    cuff = .552 if boot else .484 if high else .36
    for y,r,t in [(cuff,.126,.26 if boot or high else .04),(.295,.111,0)]:
        row([(r*sin(i*pi/8),y,r*cos(i*pi/8)) for i in range(9)],t)
    inside = 'Rubber' if boot else 'Night' if high else 'Contrast'
    material += [[inside]*8]*2
    assert len(material) == len(rings)-1
    # Highlight one triangle of the panel so the graphics share actual seam
    # edges with the upper. The slash is mirrored on the inside of the shoe.
    # Each entry selects a diagonal and the two fabrics on either side.
    cuts = {
        'Runners': {
            (4,3):(1,'Mesh','Sole'), (4,4):(1,'Shoe','Contrast'),
            (5,3):(1,'Shoe','Mesh'), (5,4):(0,'Shoe','Shoe'),
            (6,3):(0,'Shoe','Mesh'), (6,4):(0,'Shoe','Contrast'),
            (6,5):(1,'Contrast','Sole'), (6,2):(1,'Mesh','Shoe'),
            (3,1):(1,'Mesh','Sole'),
        },
        'Courts': {
            (4,2):(1,'Canvas','Scarlet'),(5,2):(0,'Canvas','Scarlet'),
            (5,4):(1,'Scarlet','Canvas'),(6,3):(0,'Canvas','Scarlet'),
            (7,3):(1,'Wine','Canvas'),(7,5):(0,'Wine','Canvas'),
            (7,4):(0,'Canvas','Wine'),(7,6):(1,'Wine','Scarlet'),
            (8,2):(1,'Scarlet','Wine'),
        },
        'Hikers': {
            (5,2):(1,'Leather','Rubber'), (5,5):(1,'Leather','Rubber'),
            (6,3):(0,'Khaki','Leather'),(7,2):(1,'Khaki','Leather'),
            (6,4):(1,'Leather','Khaki'),(7,4):(0,'Khaki','Leather'),
            (8,3):(0,'Khaki','Leather'),(7,5):(1,'Leather','Khaki'),
        },
    }[part.name]
    for j,colors in enumerate(material):
        for i,col in enumerate(colors):
            corner,a,b = cuts.get((j,i),((j+i)%2,col,col))
            for f in [-1,1]:
                quad=[rings[j][f*i],rings[j][f*(i+1)],rings[j+1][f*(i+1)],rings[j+1][f*i]]
                if corner:
                    quad = quad[1:]+quad[:1]
                part.face(quad[:3][::f],a)
                part.face([quad[0],quad[2],quad[3]][::f],b)
    part.face(rings[-1],inside)

    # Continue the outsole inward to alternating strips of tread. Every
    # pad meets the ground plane without a duplicate coplanar shoe bottom.
    bottom = rings[0]
    ground = [part.vert((x+w*.91,0,z*.94),foot) for w,_,z in profiles[0][0]]
    tread = 'Rubber' if boot else 'Wine' if high else 'Contrast'
    part.join([ground,bottom],tread,close=False)
    inner = [part.vert((x+w*.74,.012,.825*z+.014),foot) for w,_,z in profiles[0][0]]
    part.join([inner,ground],tread,close=False)
    pattern = (['Rubber','Leather','Rubber','Leather','Khaki','Rubber','Leather','Rubber']
               if boot else ['Wine','Scarlet','Wine','Scarlet','Wine','Scarlet','Wine','Scarlet']
               if high else ['Contrast','Shoe','Contrast','Shoe','Sole','Contrast','Shoe','Contrast'])
    splits = []
    for i,(w,_,z) in enumerate(profiles[0][0][:9]):
        if i in (0,8):
            splits.append([inner[i]]*5)
        else:
            depth = .019 if boot else .009
            tip = .098 if i in (2,3,4) else -.066 if i in (5,6) else 0
            mid = [part.vert((x+f*.46*w,depth,.825*z+.014+tip*(1-abs(f))),foot)
                   for f in (1,0,-1)]
            splits.append([inner[i],*mid,inner[-i]])
    for i in range(8):
        hi,lo = splits[i:i+2]
        for j in range(4):
            color = pattern[i] if j in (1,2) else (pattern[i-1] if i in (2,3,4,6) else tread)
            part.face(list(dict.fromkeys([hi[j],hi[j+1],lo[j+1],lo[j]])),color)

    # The laces share the tongue's ring positions and ankle weights. This
    # prevents the tongue cutting through them when the heel comes up.
    def lace_point(level,i,lift):
        r = int(level)
        t = level-r
        a,ka = profiles[r]
        b,kb = profiles[r+1]
        dx,y,z = [p+(q-p)*t for p,q in zip(a[i],b[i])]
        amount = ka+(kb-ka)*t
        return (x+dx,y+lift*.69,z+lift*.78),ankle(k,amount)

    heights = ([6.22,7.19,7.75,8.52] if boot else [6.11,6.72,7.28,7.93] if high
               else [6.02,6.58,7.29])
    for j,level in enumerate(heights):
        points, weights = [],[]
        direction = s*(1 if j%2 else -1)
        for i in range(-2,3):
            lift = -.01 if abs(i)==2 else .013 if abs(i)==1 else .016
            pt, weight = lace_point(level+i*direction*(.074 if high else .042),i,lift)
            points.append(pt)
            weights.append(weight)
            if boot and abs(i)==2:
                w,h,z = pt
                part.gem((w+i*.004,h+.005,z+.008),(.035,.035,.037),'Brass',weight,7)
        part.tube(points,.019 if boot else .023,'Ochre' if boot else 'Laces',
                  lambda i:weights[i],6)

    # A heel pull emerges from the counter, following the collar at the top.
    strap = 'Ochre' if boot else 'Wine' if high else 'Shoe'
    start = 7 if boot else 6
    end = len(rings)-3
    tab=[]
    for index,depth,rise in ([(i,.014,0) for i in range(start,end+1)] + [(end,.022,.044)]):
        ring, blend=profiles[index]
        _,h,z = ring[8]
        tab.append([part.vert((x+dx,h+rise,z-depth+inset),ankle(k,blend))
                    for dx,inset in [(.057,.03),(.052,0),(-.052,0),(-.057,.03)]])
    part.join(tab,strap)

    if boot:
        # Deep lug blocks integrated into the rubber bands at both edges.
        for f in [-1,1]:
            for w,z in [(.243,.428),(.251,.292),(.238,.151),(.218,-.122),(.2,-.235)]:
                part.loft([(0,.026,.043,z),(.041,.032,.052,z),(.086,.024,.044,z)],
                          'Rubber',foot,x+f*w,6)
