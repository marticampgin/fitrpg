"""Patterns for the court, campus and trail sets. Distances use the Riff bind pose."""
from math import sin, cos, pi
from mathutils import Vector

SIDES = [(-1, 'L'), (1, 'R')]
CHEST, HEAD = 'Chest', 'Skull'


def webbing(pack,side,cinch):
    """Flat padded strap. Route it above the pocket and around the ribs."""
    # Corresponding landmarks for a padded coat and the bare torso. The
    # jersey and other tops use intermediate lengths on the same slider.
    points = [
        ((.228,2.38,-.524),(.228,2.38,-.524)),
        ((.354,2.528,-.266),(.35,2.519,-.225)),
        ((.375,2.548,.07),(.357,2.514,.067)),
        ((.375,2.473,.31),(.335,2.452,.206)),
        ((.376,2.329,.393),(.347,2.317,.255)),
        ((.378,2.236,.432),(.344,2.227,.254)),
        ((.382,2.226,.432),(.344,2.217,.254)),
        ((.389,2.157,.421),(.347,2.148,.237)),
        ((.393,2.147,.418),(.348,2.138,.231)),
        ((.435,2.1,.394),(.369,2.087,.188)),
        ((.521,2.073,.32),(.393,2.054,.129)),
        ((.597,2.045,.24),(.404,2.011,.089)),
        ((.646,1.996,.128),(.404,1.961,.038)),
        ((.665,1.961,-.014),(.395,1.942,-.027)),
        ((.625,1.922,-.183),(.36,1.903,-.134)),
        ((.52,1.896,-.316),(.318,1.873,-.279)),
        ((.356,1.85,-.44),(.308,1.845,-.413)),
    ]

    def profile(path):
        vs=[Vector(p) for p in path]
        for i,p in enumerate(vs):
            direction=(vs[min(i+1,len(vs)-1)]-vs[max(i-1,0)]).normalized()
            radial=Vector((.37*p.x,max(0,p.y-2.27)*1.6,p.z))
            tangent=direction.cross(radial).normalized()
            normal=tangent.cross(direction).normalized()
            w,h=(.072,.043) if i in (6,7) else (.058,.031) if i<9 else (.042,.022)
            for across,depth in [(-1,-1),(-1,.52),(-.83,1),(.83,1),(1,.52),(1,-1)]:
                x,y,z=p+across*w*tangent+depth*h*normal
                yield side*x,y,z

    path,bare=zip(*points)
    rings=[]
    for i,(current,target) in enumerate(zip(profile(path),profile(bare),strict=True)):
        if i%6==0:
            rings.append([])
        index=pack.vert(current,CHEST)
        cinch[index]=(target[0],-target[2],target[1])
        rings[-1].append(index)
    pack.join([r[::side] for r in rings],lambda j,i: 'Ochre' if j==6 else 'Night')


def make_collection(Part, tailor, embroidery, chevron, elbow_weights):
    names = []

    def pattern(name):
        names.append(name)
        return Part(name)

    def stripes(colors):
        return lambda j, i: colors[j]

    def stitch(part, path, width, color='Tape', back=False):
        embroidery(part, path, width, CHEST, color, back)

    def mirror(path, side):
        return [(x*side, y, z) for x, y, z in path]

    # Loose tank with side inserts. Cut the neck into a shallow V and slope
    # the shoulder seams down the back. Both numbers follow the cloth.
    jersey = pattern('Jersey')
    rings = []
    for y, w, d, dip in [
        (1.429,.546,.423,0), (1.464,.551,.426,0), (1.496,.551,.424,0),
        (1.684,.544,.412,0), (1.81,.541,.408,0), (1.932,.54,.402,0),
        (2.075,.54,.394,0), (2.329,.536,.381,0),
        (2.503,.449,.321,.131), (2.551,.423,.311,.144), (2.566,.301,.277,.146)
    ]:
        ring = []
        # Continue contrast armhole tape directly into the knit. Separate
        # trim at this angle can sink under the cloth as the shoulder lifts.
        angles = [0,pi/8,pi/4,.862,.997,3*pi/8,pi/2,5*pi/8,3*pi/4,7*pi/8]
        for a in [*angles,pi,*[-v for v in reversed(angles[1:])]]:
            neck = dip*max(0, 1-abs(sin(a))*1.7) if cos(a) > 0 else 0
            ring.append(jersey.vert((w*sin(a), y-neck, d*cos(a)+.31*neck), CHEST))
        rings.append(ring)

    def knit(j, i):
        if j in (0,9): return 'Night'
        if j in (1,8): return 'Tape'
        if min(i,19-i)==3: return 'Tape'
        if min(i,19-i) in (5,6): return 'Fold'
        return 'Shell'

    jersey.join(rings, knit, facets=True)
    for back in (False,True):
        size = 1.16 if back else 1
        for line in [
            [(-.225,.145),(-.181,.184),(-.094,.184),(-.051,.142),(-.051,-.131),
             (-.096,-.174),(-.18,-.174),(-.225,-.131),(-.225,.145)],
            [(.055,.108),(.055,.179),(.248,.179),(.119,-.183)]
        ]:
            stitch(jersey, [((-1 if back else 1)*x*size,2.013+y*size) for x,y in line],
                   .032*size,'Tape',back)
    chevron(jersey,0,2.292,.099,CHEST,'Tape')
    stitch(jersey, [(-.309,1.58),(-.172,1.58)],.037,'Night')
    stitch(jersey, [(-.274,1.58),(-.202,1.58)],.012)
    tailor(jersey)

    # Baseball collar, press studs, contrast raglan sleeves and chenille P.
    varsity = pattern('Varsity')
    varsity.loft([(1.49,.494,.391),(1.524,.506,.396),(1.55,.514,.4),
                  (1.577,.512,.403),(1.597,.514,.406),(1.64,.52,.409),
                  (1.715,.591,.439),(1.929,.609,.45),(2.281,.629,.455),
                  (2.406,.575,.412),(2.496,.49,.348),(2.537,.317,.277)],
                 stripes(['Fold','Tape','Shell','Tape','Fold']+['Shell']*6),CHEST,n=16)
    varsity.loft([(2.458,.383,.339),(2.522,.377,.337),(2.548,.372,.335),
                  (2.582,.342,.311),(2.6,.33,.31)],
                 stripes(['Fold','Tape','Shell','Fold']),CHEST,n=14)
    stitch(varsity, [(.014,1.627),(.014,2.473)],.029,'Fold')
    for y,z in [(1.674,.426),(1.855,.451),(2.034,.456),(2.21,.458),(2.393,.422)]:
        # Recess the stem past the placket, including when Gather forms
        # a ridge across the front of the jacket during a jump.
        varsity.gem((.013,y,z-.013),(.032,.034,.052),'Tape',CHEST,8)
    for width,color in [(.043,'Fold'),(.029,'Canvas')]:
        stitch(varsity,[(.18,2.058),(.18,2.333),(.31,2.333),(.36,2.292),
                        (.36,2.204),(.312,2.16),(.18,2.16)],width,color)
    stitch(varsity, [(-.359,2.228),(-.266,2.31),(-.204,2.249),(-.166,2.276),(-.113,2.231)],.017,'Sun')
    for x in (-.143,0,.143):
        stitch(varsity,[(x-.082,2.053),(x+.062,2.241)],.041,'Canvas',True)
    tailor(varsity)

    # A segmented down vest. Each baffle tucks into a dark welt on both sides.
    vest = pattern('Gilet')
    rows = [(1.483,.527,.414),(1.547,.553,.427)]
    fills = ['Night']
    for i in range(4):
        y = 1.547+i*.218
        w = [.616,.636,.656,.643][i]
        d = [.485,.501,.505,.468][i]
        rows.extend([(y+.048,w,d),(y+.146,w+.01,d+.01),(y+.202,w-.047,d-.031),
                     (y+.218,w-.05,d-.037)])
        fills.extend(['Shell','Shell','Shell','Fold'])
    rows.extend([(2.492,.525,.392),(2.549,.418,.334),(2.584,.327,.292)])
    fills.extend(['Sun']*3)
    # Collapse the quilt relief at the zipper. Both sides of the placket
    # share the same centre line so the tape has a clean silhouette.
    rings=[]
    for y,w,d in rows:
        z=.467+.033*cos((y-1.932)*4.7)-.064*max(0,(y-2.389)/.181)
        row=[vest.vert((0,y,z),CHEST),vest.vert((.081,y,z-.004),CHEST)]
        for i in range(1,14):
            a=i*pi/7
            row.append(vest.vert((w*sin(a),y,d*cos(a)),CHEST))
        row.append(vest.vert((-.081,y,z-.004),CHEST))
        rings.append(row)
    vest.join(rings,stripes(fills),facets=True)
    vest.loft([(2.46,.412,.348),(2.502,.473,.406),(2.607,.475,.402),
               (2.644,.447,.388),(2.648,.315,.296)],
              stripes(['Fold','Shell','Sun','Fold']),CHEST,n=14)
    stitch(vest,[(0,1.529),(0,2.62)],.034,'Night')
    stitch(vest,[(0,1.529),(0,2.609)],.009,'Sole')
    stitch(vest,[(.018,2.483),(.043,2.288)],.018,'Ochre')
    stitch(vest,[(-.29,2.261),(-.125,2.261)],.056,'Night')
    chevron(vest,-.208,2.266,.068,CHEST,'Tape')
    tailor(vest)

    for name in ['VarsityArms','Thermal']:
        part=pattern(name)
        for s,k in SIDES:
            weights=elbow_weights(k)
            if name=='VarsityArms':
                radii=[.172,.191,.19,.238,.256,.237,.243,.252,.263,.279,.269,.247,.122]
                colors=['Fold','Shell','Canvas','Canvas','Canvas','Canvas','Canvas',
                        'Canvas','Canvas','Canvas','Canvas','Canvas']
                # Knit cuffs use the forearm bone and turn with the wrist.
                part.loft([(1.47,.183,.183),(1.499,.195,.195),(1.534,.198,.198),
                           (1.553,.199,.199)],stripes(['Tape','Shell','Tape']),'Sleeve'+k,.556*s)
            else:
                radii=[.166,.177,.176,.203,.212,.193,.199,.202,.215,.218,.221,.208,.109]
                colors=['Fir','Moss','Canvas','Canvas','Canvas','Canvas','Canvas',
                        'Canvas','Canvas','Canvas','Canvas','Khaki']
            heights=[1.449,1.519,1.599,1.644,1.72,1.83,1.932,2.03,2.103,2.182,2.31,2.437,2.521]
            sleeve=[(y,r,r*1.03,0,(-.078 if j==12 else -.02 if j==11 else 0)*s)
                    for j,(y,r) in enumerate(zip(heights,radii))]
            if name=='VarsityArms':
                # Contrasting stripes are in the sleeve itself, so a bend
                # cannot pull the stripes away from the underlying fabric.
                sleeve[10:10]=[(2.214,.278,.287),(2.243,.276,.285),(2.29,.271,.28)]
                weights[10:10]=['Arm'+k]*3
                colors[9:10]=['Shell','Canvas','Shell','Canvas']
            part.loft(sleeve,stripes(colors),lambda j:weights[j],.556*s,n=10)
        part.finish()


    # Independent lower halves. Keep the socks inside the shorts mesh so
    # their length stays correct even with the tall hiking boot or bare paws.
    from footwear import ankle, make_shoe
    shorts = pattern('Shorts')
    wide = pattern('Wide')
    hem = {}
    taper = pattern('Taper')
    for part, fabric in [(shorts,'Scarlet'),(wide,'Wash'),(taper,'Twill')]:
        part.loft([(1.21,.329,.261),(1.386,.506,.312),(1.532,.487,.336),
                   (1.605,.462,.33),(1.674,.431,.289)],stripes([fabric]*2+['Night']*2),'Pelvis',n=14)
    for s,k in SIDES:
        x=.285*s
        thigh, knee, shin='Thigh'+k,'Knee'+k,'Shin'+k
        shorts.loft([(.268,.105,.109),(.412,.116,.116),(.537,.132,.132),
                     (.592,.139,.135),(.632,.149,.153),
                     (.667,.158,.158),(.705,.168,.168),(.74,.172,.172),
                     (.779,.165,.168),(.911,.179,.176),(1.092,.194,.193),
                     (1.264,.222,.213)],
                    stripes(['Canvas']*4+['Scarlet','Canvas','Night','Canvas','Cocoa','Cocoa','Cocoa']),
                    lambda j:([ankle(k,t) for t in (0,.05,.27,.54,.72,.84,.92,1)]
                              +[{shin:.66,knee:.34},knee,{thigh:.81,knee:.19},thigh])[j],x)
        def blocks(j,i):
            side=i if s>0 else 11-i
            if j < 3: return ['Night','Tape','Night'][j]
            if side==2: return 'Tape'
            if side==3: return 'Wine'
            return 'Scarlet'
        shorts.loft([(.994,.331,.297),(1.025,.332,.301),(1.073,.331,.302),
                     (1.098,.328,.305),(1.279,.316,.311),(1.467,.309,.32),
                     (1.598,.212,.221)],blocks,lambda j:thigh if j<5 else
                    {thigh:.78,'Pelvis':.22} if j==5 else {thigh:.39,'Pelvis':.61},x,12)
        # Cuffed jeans with a slightly bowed outer seam and a folded facing.
        rows=[(.262,.108),(.422,.123),(.456,.151),(.498,.226),(.57,.256),
              (.58,.257),(.62,.291),(.712,.287),(.815,.301),(.93,.306),
              (1.063,.318),(1.283,.327),(1.456,.321),(1.62,.192)]
        rolled=[(.262,.108),(.427,.123),(.564,.146),(.646,.202),(.704,.246),
                (.715,.241),(.743,.29),(.783,.283),(.838,.301)]
        weights=[ankle(k,t) for t in (0,.05,.21,.54,.74,.85,1)]+[
                         {shin:.81,knee:.19},{shin:.48,knee:.52},knee,
                         {thigh:.72,knee:.28},thigh,{thigh:.92,'Pelvis':.08},{thigh:.45,'Pelvis':.55}]
        def selvedge(j,i):
            if j == 3: return 'Seam'
            if j in (0,1,2,4): return 'Raw'
            return 'Raw' if (i if s>0 else 11-i)==3 else 'Wash'
        rings=[]
        for j,(y,r) in enumerate(rows):
            ring=[]
            for i in range(12):
                a=i*pi/6
                turn=.015*sin(2*a+.93*j) if j in (6,7,8,10) else 0
                dx=.017*s if 4<=j<9 else 0
                idx=wide.vert((x+dx+r*sin(a),y+turn,r*cos(a)),weights[j])
                if j<len(rolled):
                    h,w=rolled[j]
                    hem[idx]=(x+dx+w*sin(a),-w*cos(a),h+turn)
                ring.append(idx)
            rings.append(ring)
        wide.join(rings,selvedge,facets=True)

        # A slim technical cut with an articulated knee, a side insert
        # folded into the leg, and a contrasting cuff just above the shoe.
        rows=[(.268,.105,.108),(.428,.119,.122),(.484,.147,.145),
              (.51,.153,.149),(.565,.16,.154),(.622,.157,.16),
              (.706,.195,.19),(.806,.207,.194),(.93,.212,.212),
              (1.052,.22,.21),(1.226,.267,.26),(1.434,.293,.311),(1.619,.216,.213)]
        weights=[ankle(k,t) for t in (0,.05,.18,.22,.42,.71)]+[
             {shin:.85,knee:.15},{shin:.48,knee:.52},knee,
             {thigh:.58,knee:.42},thigh,{thigh:.91,'Pelvis':.09},{thigh:.45,'Pelvis':.55}]
        def insert(j,i):
            if j<2: return 'Cuff'
            if j<5: return 'Flap' if j==3 else 'Contrast'
            side = i if s>0 else 15-i
            if side==3 and j==6: return 'Tape'
            if side==3 or (side==4 and j>8): return 'Flap'
            if side==5 and j>=9: return 'Contrast'
            return 'Twill'
        rings=[]
        for j,(y,w,d) in enumerate(rows):
            ring=[]
            for i in range(16):
                turn = -.29 if j in (6,7,8) else .097 if j in (10,11) else 0
                a = i*pi/8 + s*turn
                dy = .054*cos(a) if j==6 else -.042*cos(a) if j==9 else 0
                ring.append(taper.vert((x+w*sin(a),y+dy,d*cos(a)),weights[j]))
            rings.append(ring)
        taper.join(rings,insert,facets=True)
    shorts.finish()
    # High tops and boots lift the folded hem. Skin both shapes to the
    # same ankle blend so the shoe cannot emerge through the turned edge.
    jeans=wide.finish()
    jeans.shape_key_add(name='Basis')
    roll=jeans.shape_key_add(name='Roll',from_mix=False)
    for i,point in hem.items():
        roll.data[i].co=point
    taper.finish()

    # Shoes, angled ankle sockets and soles are made against the same
    # bind foot. Keep style changes visible from the back and underneath.
    for name in ['Hikers', 'Courts']:
        shoe = pattern(name)
        for s,k in SIDES:
            make_shoe(shoe,s,k)
        shoe.finish()


    # Full brim with two high notches for the ears, sandwich binding, a
    # woven patch, and vents. Its crown clears the tallest fringe point.
    hat=pattern('Bucket')
    hat.loft([(3.561,.735,.666,-.011),(3.689,.733,.654,-.023),
              (3.734,.73,.647,-.027),(3.954,.669,.606,-.039),
              (4.009,.61,.547,-.036),(3.996,.464,.42,-.036)],
             stripes(['Fir','Khaki','Moss','Moss','Fir']),HEAD,n=16)
    brim=[]
    for w,d,h in [(.699,.625,3.669),(.93,.862,3.558),(.957,.892,3.535),
                  (.965,.899,3.498),(.738,.668,3.608)]:
        row=[]
        for i in range(24):
            a=pi*i/12
            notch=abs(sin(a))**12
            row.append(hat.vert(((w-(w-.715)*notch)*sin(a),
                                 h+.075*notch+.025*cos(3*a-.36),d*cos(a)-.023),HEAD))
        brim.append(row)
    hat.join(brim,stripes(['Moss','Khaki','Fir','Fir']),False,True)
    embroidery(hat,[(-.139,3.834),(.139,3.834)],.077,HEAD,'Canvas')
    chevron(hat,0,3.832,.096,HEAD,'Fir')
    for s,k in SIDES:
        for x,z in [(.643,.185),(.679,.006)]:
            hat.gem((s*x,3.836,z),(.028,.033,.036),'Fir',HEAD,6)
    hat.finish()

    glasses=pattern('Readers')
    for s,k in SIDES:
        rim=[]
        for i in range(21):
            a=i*pi/10
            rim.append((s*(.316+.231*sin(a)),3.229+.209*cos(a),
                        .658-.094*sin(a)-.036*cos(a)))
        glasses.tube(rim,.018,'Brass',HEAD,6)
        glasses.tube(mirror([(.532,3.29,.553),(.617,3.282,.435),(.711,3.251,.219),
                             (.686,3.225,.042),(.58,3.181,-.113)],s),.018,'Brass',HEAD)
        glasses.gem((.543*s,3.284,.562),(.041,.032,.029),'Leather',HEAD,7)
    glasses.tube([(-.093,3.266,.751),(0,3.291,.719),(.093,3.266,.751)],.019,'Brass',HEAD)
    glasses.finish()

    # Wrist tape stretches around long sleeves. Keep the inner edge
    # pinched in so the ribbing cannot float free on a slim forearm.
    bands=pattern('Sweatbands')
    for s,k in SIDES:
        bands.loft([(1.463,.14,.133),(1.479,.169,.17),(1.508,.176,.175),
                    (1.546,.177,.176),(1.587,.178,.177),(1.624,.176,.175),
                    (1.641,.148,.144)],stripes(['Night','Night','Canvas','Scarlet','Canvas','Night']),
                   'Sleeve'+k,.556*s,n=10)
    obj=bands.finish()
    obj.shape_key_add(name='Basis')
    key=obj.shape_key_add(name='Cuffed',from_mix=False)
    for vertex in key.data:
        x,d,y=vertex.co
        gain=1.27+.11*(y-1.469)/.18
        center=.556 if x>0 else -.556
        vertex.co.x=center+(x-center)*gain
        vertex.co.y*=gain

    # Roll-top bag shares the back slot with wings. The shoulder straps
    # are part of the garment skin, while the pack itself rides the chest.
    pack=pattern('Daypack')
    pack.loft([(1.659,.311,.152,-.483),(1.731,.429,.227,-.509),(1.882,.452,.236,-.532),
               (2.257,.468,.246,-.528),(2.419,.414,.211,-.508),(2.5,.384,.153,-.501)],
              stripes(['Night','Night','Pond','Pond','Lagoon']),CHEST,n=12)
    pack.loft([(1.796,.277,.106,-.676),(1.861,.352,.141,-.695),
               (2.082,.364,.154,-.697),(2.133,.3,.114,-.695)],
              stripes(['Fir','Lagoon','Night']),CHEST,n=10)
    pack.tube([(-.454,2.426,-.528),(0,2.434,-.561),(.454,2.426,-.528)],
              [.103,.139,.103],'Lagoon',CHEST,9,1.26)
    pack.tube([(0,2.445,-.637),(0,2.336,-.767),(0,2.157,-.781)],.047,'Night',CHEST,5)
    pack.loft([(2.157,.081,.036,-.777),(2.265,.08,.036,-.786)],'Ochre',CHEST,n=6)
    stitch(pack,[(-.108,1.944),(0,2.033),(.052,1.984),(.097,2.013),(.148,1.965)],.016,'Tape',True)
    cinch={}
    for s,k in SIDES:
        webbing(pack,s,cinch)
        pack.tube(mirror([(.395,2.354,-.493),(.445,2.238,-.521),(.459,1.965,-.534),
                          (.376,1.771,-.505)],s),.034,'Night',CHEST,6)
    # A thin tank needs a shallower harness than the quilted vest. Pull
    # the straps and their adjusters in together, including the side return.
    obj=tailor(pack)
    key=obj.shape_key_add(name='Cinched',from_mix=False)
    for i,target in cinch.items():
        key.data[i].co=target
    return names
