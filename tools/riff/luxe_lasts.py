"""Moccasins, stage boots and open sandals. Y=0 is the contact surface."""
from math import cos, sin, pi
from construction import Part, sides
from footwear import ankle
from luxe_patterns import shaded, stripes

RUBBER, TREAD = 'LuxeRubber','LuxeTread'


class Last:
    """Keep the heel, waist and ball aligned between outsole and upper."""
    def __init__(self, part, s, k):
        self.part = part
        self.x = .285*s
        self.k = k
        self.rings = []

    def row(self, half, shin=0):
        weight = ankle(self.k,shin)
        pair = half+[(-w,y,z) for w,y,z in half[-2:0:-1]]
        self.rings.append([self.part.vert((self.x+w,y,z),weight) for w,y,z in pair])

    def sole(self, plan, bands, rise):
        for y,w,d,curve in bands:
            self.row([(x*w,y+curve*lift,z*d) for (x,z),lift in zip(plan,rise)])

    def sew(self, materials):
        assert len(materials)+1 == len(self.rings)
        self.part.join(self.rings,stripes(*materials),facets=True)


def loafers():
    shoes = Part('Loafers')
    hide, apron, keeper = 'PennyHide','PennyApron','PennyBand'
    for s,k in sides:
        last = Last(shoes,s,k)
        x,foot = last.x,'Foot'+k
        last.sole(
            [(0,.559),(.134,.543),(.211,.484),(.244,.343),(.227,.192),
             (.189,.053),(.183,-.099),(.179,-.209),(.125,-.278),(0,-.303)],
            [(0,.951,.962,1),(.029,.987,.992,.51),(.061,1,1,0),
             (.073,.991,.992,0),(.087,.967,.973,0)],
            [.028,.019,.004,0,.011,.029,.032,.032,.032,.032])
        last.row([(0,.172,.536),(.124,.172,.519),(.193,.164,.463),(.224,.164,.321),
                  (.219,.161,.191),(.179,.171,.053),(.172,.184,-.102),
                  (.164,.208,-.201),(.118,.218,-.244),(0,.224,-.282)])
        last.row([(0,.218,.476),(.104,.218,.464),(.169,.219,.411),(.193,.221,.332),
                  (.192,.231,.181),(.171,.243,.058),(.161,.237,-.076),
                  (.157,.256,-.174),(.104,.271,-.223),(0,.278,-.258)])
        last.row([(0,.244,.44),(.084,.243,.427),(.143,.239,.39),(.17,.24,.315),
                  (.176,.252,.183),(.166,.255,.056),(.157,.261,-.078),
                  (.148,.27,-.157),(.105,.288,-.203),(0,.294,-.243)])
        last.row([(0,.239,.414),(.078,.239,.4),(.126,.237,.376),(.152,.24,.311),
                  (.164,.247,.179),(.158,.258,.06),(.153,.268,-.074),
                  (.146,.281,-.149),(.104,.297,-.2),(0,.302,-.236)])
        last.row([(0,.279,.244),(.065,.277,.239),(.111,.273,.226),(.138,.265,.196),
                  (.153,.274,.14),(.16,.274,.054),(.159,.273,-.062),
                  (.144,.299,-.138),(.095,.301,-.187),(0,.316,-.221)])
        last.row([(0,.341,.151),(.059,.34,.145),(.099,.334,.133),(.129,.318,.119),
                  (.146,.307,.084),(.161,.301,.022),(.149,.305,-.06),
                  (.125,.314,-.119),(.078,.323,-.155),(0,.337,-.181)],.036)
        last.row([(0,.365,.127),(.047,.365,.122),(.084,.358,.111),(.105,.349,.096),
                  (.127,.329,.073),(.143,.321,.021),(.137,.319,-.05),
                  (.116,.329,-.089),(.073,.34,-.124),(0,.351,-.157)],.052)
        last.sew([RUBBER,'LuxeSaddle','LuxeThread',keeper,
                  hide,hide,apron,keeper,apron,hide,keeper])
        shoes.loft([(0,.162,.133,-.156),(.019,.181,.141,-.156),(.054,.185,.146,-.156)],
                   stripes(RUBBER,'LuxeLeather'),foot,x,n=12)
        # Raised moccasin apron seam, a rolled leather strap and a penny slit.
        seam = [(-.178,.253,.196),(-.172,.25,.32),(-.144,.248,.391),
                (-.084,.25,.427),(0,.251,.441)]
        shoes.tube([(x+a,y,z) for a,y,z in seam+[(-a,b,c) for a,b,c in seam[-2::-1]]],
                   .008,'LuxeThread',foot,5)
        strap = []
        for a,b in [(-.221,.105),(-.207,.207),(-.156,.264),(-.085,.291),(0,.297),
                    (.085,.291),(.156,.264),(.207,.207),(.221,.105)]:
            strap.append([shoes.vert((x+a,b+offset,z),foot) for offset,z in [
                (-.026,.156),(.022,.151),(.023,.203),(.004,.284),(-.017,.278)]])
        shoes.join(strap,lambda j,i:hide if i==1 else keeper,facets=True)
        shoes.tube([(x-.064,.316,.231),(x,.32,.231),(x+.064,.316,.231)],
                   .014,'LuxePunch',foot,5,.64)
        shoes.gem((x,.317,.231),(.026,.013,.024),'LuxeGold',foot,8)
    shaded(shoes.finish(),'Runners')


def stompers():
    boots = Part('Stompers')
    hide, thread, toe = 'StageBoot','StageThread','StageToe'
    steel, nickel = 'LuxeSteel','LuxeNickel'
    for s,k in sides:
        last = Last(boots,s,k)
        x,foot = last.x,'Foot'+k
        last.sole(
            [(0,.608),(.15,.58),(.247,.502),(.276,.328),(.263,.16),
             (.239,.024),(.236,-.142),(.211,-.257),(.148,-.314),(0,-.336)],
            [(.037,.966,.98,1),(.091,1,1,.65),(.133,1,1,.34),(.145,.988,.983,.22),
             (.166,.971,.976,0),(.18,.964,.974,0)],
            [.023,.019,.003,0,.003,.021,0,.002,.005,.009])
        last.row([(0,.266,.569),(.14,.26,.547),(.213,.246,.463),(.252,.246,.317),
                  (.234,.255,.137),(.216,.255,.014),(.213,.259,-.122),
                  (.187,.267,-.225),(.129,.268,-.277),(0,.275,-.307)])
        last.row([(0,.333,.472),(.137,.325,.45),(.197,.312,.411),(.234,.294,.307),
                  (.228,.309,.135),(.208,.319,.002),(.21,.325,-.114),
                  (.189,.339,-.21),(.123,.335,-.259),(0,.346,-.284)])
        last.row([(0,.381,.349),(.111,.374,.337),(.175,.358,.314),(.21,.356,.249),
                  (.222,.376,.129),(.22,.388,.004),(.203,.387,-.108),
                  (.177,.386,-.187),(.119,.397,-.232),(0,.414,-.261)],.03)
        last.row([(0,.523,.249),(.101,.514,.237),(.143,.503,.21),(.187,.486,.166),
                  (.215,.476,.089),(.219,.478,.006),(.203,.471,-.09),
                  (.169,.483,-.164),(.112,.493,-.203),(0,.493,-.222)],.19)
        for y,w,d,t in [(.555,.224,.239,.29),(.608,.24,.236,.442),
                        (.623,.247,.244,.469),(.661,.245,.242,.566),(.673,.227,.221,.61)]:
            last.row([(w*sin(i*pi/9),y,d*cos(i*pi/9)) for i in range(10)],t)
        last.sew([RUBBER,TREAD,RUBBER,thread,RUBBER,toe,toe,hide,
                  hide,toe,hide,RUBBER,hide,toe])
        # Graduated tread blocks. The contact patch is the bottom of the
        # lugs, so the existing board and ground solvers pick it up directly.
        for z,w,h in [(-.225,.181,0),(-.12,.212,0),(.108,.231,0),
                      (.213,.246,0),(.318,.251,0),(.423,.227,.003),(.511,.168,.013)]:
            for side in (-1,1):
                blocks = []
                for y,scale in [(h,.86),(.019+h,1),(.08,1)]:
                    blocks.append([boots.vert((x+side*w*u,y,z+d*scale),foot) for u,d in
                                   [(.063,.042),(.946,.046),(1,.015),(1,-.027),(.093,-.035)][::side]])
                boots.join(blocks,RUBBER)
        boots.tube([(x-.199,.323,.35),(x-.133,.37,.364),(x,.384,.365),
                    (x+.133,.37,.364),(x+.199,.323,.35)],.011,steel,foot,6)
        # Alternate each crossover over and under. Lace tips and the little
        # steel eyes inherit the same ankle mix as the tongue at that level.
        lace = [(.407,.338,.046),(.464,.303,.114),(.524,.25,.183),(.589,.239,.38)]
        for side in (-1,1):
            for i,(y,z,t) in enumerate(lace):
                boots.gem((x+.116*side,y,z-.013),(.027,.024,.021),nickel,ankle(k,t),6)
                if i==3:
                    continue
                y2,z2,t2 = lace[i+1]
                boots.tube([(x+side*.116,y,z),(x,(y+y2)/2,(z+z2)/2+.021+side*.009),
                            (x-side*.116,y2,z2)],.013,thread,
                           lambda j:ankle(k,t+(t2-t)*j/2),5)
        for y,d,t in [(.454,.211,.145),(.576,.229,.374)]:
            pts = [(x+s*w,y+h,z) for w,h,z in [
                (d,-.04,.062),(d+.014,-.04,-.048),(d+.014,.04,-.048),
                (d,.04,.062),(d,-.04,.062)]]
            boots.tube(pts,.015,nickel,ankle(k,t),6)
        boots.tube([(x,.596,-.206),(x,.698,-.255),(x,.728,-.214),(x,.639,-.176)],
                   .035,thread,ankle(k,.54),5,.58)
    shaded(boots.finish(),'Runners')


def slides():
    sandals = Part('Slides')
    band, tape, side = 'SlideBand','SlideStitch','SlideEdge'
    for s,k in sides:
        last = Last(sandals,s,k)
        x,foot = last.x,'Foot'+k
        last.sole(
            [(0,.531),(.119,.515),(.214,.461),(.259,.351),(.265,.194),
             (.239,.044),(.208,-.113),(.174,-.193),(.108,-.239),(0,-.257)],
            [(0,.929,.962,1),(.024,.982,.992,.6),(.042,.997,1,.25),
             (.095,1,1,0),(.103,.97,.982,0),(.094,.893,.903,0)],
            [.019,.014,.005,0,0,.009,0,0,.003,.007])
        last.sew([RUBBER,side,'LuxeCork','LuxeThread','LuxeSaddle'])
        # Three connected toes continue through the arch to the shin.
        # Cocoa and Espresso are palette slots owned by the active species.
        bare = Last(sandals,s,k)
        toes = [(0,.471),(.062,.454),(.082,.391),(.108,.439),(.166,.426),
                (.216,.374),(.225,.247),(.203,.074),(.165,-.081),(.121,-.157),(0,-.196)]
        for y,r in [(.088,.922),(.151,1),(.197,.96)]:
            bare.row([(u*r,y-(.021 if i==2 and y>.16 else 0),v*r)
                      for i,(u,v) in enumerate(toes)])
        bare.row([(0,.236,.326),(.046,.235,.312),(.071,.23,.301),(.101,.224,.284),
                  (.155,.219,.242),(.19,.211,.167),(.199,.206,.067),(.178,.208,-.008),
                  (.158,.201,-.088),(.094,.211,-.143),(0,.218,-.167)])
        for y,w,d,z,t in [(.314,.153,.176,.007,.012),(.404,.114,.122,0,.04)]:
            bare.row([(w*sin(i*pi/10),y,z+d*cos(i*pi/10)) for i in range(11)],t)
        bare.sew(['Cocoa','Cocoa','Cocoa','Espresso','Espresso'])
        # Two curved leather bands with turned stitch lines. Lower the
        # outer returns into the cork rather than clipping them at toe level.
        for z,h,w,r in [(.272,.168,.247,.069),(.088,.227,.216,.071)]:
            rows = []
            for j in range(13):
                a = pi*j/12
                arch = sin(a)**.663
                y = .095+h*arch
                row = []
                for t,b in [(-1,-.021),(-1,.005),(-.828,.011),(.837,.011),(1,.004),(1,-.02)]:
                    row.append(sandals.vert((x+(w+b)*cos(a),y+b*arch-.027*t*arch,z+r*t),foot))
                rows.append(row)
            sandals.join(rows,lambda j,i:[side,tape,band,tape,side,side][i])
            # The buckle follows the actual leather arch on the outside
            # of either foot, including the strap's taper across the instep.
            def buckle(a,t):
                arch = sin(a)**.663
                return (x+s*(w+.021)*cos(a), .095+(h+.021-.027*t)*arch, z+r*t)
            loop = [buckle(a,t) for a,t in [
                (.318,-.747),(.318,.747),(.554,.747),(.851,.747),
                (.851,-.747),(.554,-.747),(.318,-.747)]]
            sandals.tube(loop,.012,'LuxeGold',foot,6)
            sandals.tube([buckle(.318,0),buckle(.55,0),buckle(.671,0)],.009,'LuxeGold',foot,5)
    shaded(sandals.finish(),'Runners')
