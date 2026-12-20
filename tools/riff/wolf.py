"""Glacier wolf. A flared silver ruff, flinty eyes and a dark saddle plume."""
from canine import skull_half, cheek_folds, expression_keys, muzzle, nose, feathered_tail
from eyes import sockets

for swatch, color in {
    'WolfAsh':'727f92', 'WolfSlate':'464d65', 'WolfNight':'293046',
    'WolfIce':'b9c9d4', 'WolfSteel':'899daf', 'WolfIvory':'fff0d6',
    'WolfSnow':'fff8e9', 'WolfPearl':'e2ddcf', 'WolfRose':'b27272',
    'WolfIris':'3b9ab8', 'WolfGlass':'acfbfa', 'WolfLeather':'282334',
}.items():
    fabric(swatch,color,.32 if swatch in ('WolfLeather','WolfIris') else .78)

# Open the temples up towards the swept ears. The pale blaze narrows along
# the bridge and continues beneath the eyes into the cheek flares.
cage = [
    [(0,2.638,.292),(.168,2.666,.231),(.283,2.694,.099),(.341,2.691,-.032),
     (.304,2.701,-.192),(.223,2.724,-.299),(.128,2.754,-.332),(0,2.772,-.353)],
    [(0,2.742,.55),(.155,2.767,.485),(.461,2.81,.349),(.606,2.779,.127),
     (.554,2.774,-.197),(.474,2.813,-.336),(.261,2.851,-.441),(0,2.856,-.491)],
    [(0,2.961,.817),(.153,2.987,.732),(.483,2.963,.493),(.676,2.954,.239),
     (.718,2.944,-.137),(.559,2.976,-.376),(.327,3.027,-.541),(0,3.076,-.579)],
    [(0,3.144,.7),(.119,3.084,.682),(.433,3.064,.536),(.759,3.144,.207),
     (.694,3.148,-.187),(.583,3.138,-.378),(.322,3.177,-.529),(0,3.176,-.613)],
    [(0,3.247,.624),(.078,3.245,.624),(.374,3.216,.559),(.722,3.233,.253),
     (.667,3.253,-.139),(.581,3.27,-.38),(.313,3.299,-.534),(0,3.289,-.608)],
    [(0,3.391,.555),(.144,3.453,.54),(.383,3.456,.452),(.626,3.396,.212),
     (.609,3.4,-.115),(.533,3.45,-.333),(.291,3.49,-.482),(0,3.48,-.555)],
    [(0,3.598,.447),(.189,3.574,.461),(.371,3.596,.356),(.528,3.552,.177),
     (.533,3.552,-.087),(.398,3.595,-.289),(.267,3.633,-.412),(0,3.637,-.455)],
    [(0,3.772,.123),(.091,3.77,.094),(.16,3.769,.062),(.181,3.745,.018),
     (.19,3.746,-.09),(.163,3.753,-.164),(.089,3.769,-.219),(0,3.774,-.238)]
]
snow, pearl, ice = 'WolfIvory','WolfPearl','WolfIce'
steel, ash, slate, dark = 'WolfSteel','WolfAsh','WolfSlate','WolfNight'
colors = [
    [pearl,pearl,pearl,ice,ice,ash,slate],
    [snow,snow,snow,pearl,ice,ash,slate],
    [snow,snow,snow,ice,ash,ash,slate],
    [ice,ice,ash,steel,ash,slate,slate],
    [slate,slate,slate,slate,slate,slate,dark],
    [slate,slate,ash,ash,slate,slate,dark],
    [dark,slate,slate,slate,slate,dark,dark],
]
# The darker stripe ends in an upward flick above the two-tier white ruff.
locks = {
    (1,3):((.79,2.744,-.096),[pearl,ice,snow,snow]),
    (2,3):((.958,2.973,-.089),[ice,steel,snow,snow]),
    (3,3):((.872,3.224,-.047),[ash,slate,steel,ash]),
    (1,4):((.673,2.732,-.413),[ice,ash,ice,ice]),
    (2,4):((.829,2.891,-.453),[ash,slate,steel,steel]),
    (3,4):((.788,3.173,-.429),[slate,slate,ash,ash]),
}
eyes = sockets(
    Part,keyed_part,'Wolf',mask=slate,iris='WolfIris',accent='WolfGlass',
    white='WolfSnow',limbus=dark,brow=dark,rim=slate,lid=slate,lower=steel,
    bridge=[steel,snow,snow,ice,ash,slate,slate,steel],
    pitch=.046,width=.179,top=.125,bottom=.092,neutral=.06,drop=.078,
    color=(.089,.099),pupil=(.056,.073),lidWidth=.025,xbias=.007,gaze=.018,
    points=[(.126,3.318,.641),(.211,3.383,.6),(.348,3.435,.527),
            (.507,3.415,.407),(.368,3.382,.53),(.231,3.328,.608)],
)
face = Part('Wolf')
for s,k in sides:
    rows = skull_half(face,cage,colors,s,locks)
    cheek_folds(face,rows,s,locks)
    eyes(face,s,k,rows)
    # A cupped triangular ear with a split inner rim and a pale fur fan.
    edge = [(.393,3.51,.132),(.689,3.311,.088),(.85,3.449,-.021),
            (.9,3.804,-.141),(.866,4.039,-.16),(.797,4.003,-.132),
            (.538,3.775,.013),(.428,3.634,.074)]
    loops = []
    for r,d in [(.09,-.254),(.69,-.169),(.995,-.018),(1,.033),
                (.809,.078),(.656,.076),(.546,.031),(.179,-.024)]:
        loops.append([face.vert((s*(.662+(x-.662)*r),3.619+(y-3.619)*r,z*r+d),'Ear'+k)
                      for x,y,z in edge[::s]])
    def ear_tint(j,i):
        i = i if s>0 else (6-i)%8
        if j<4 and i in (2,3,4):
            return dark
        if j==4 and i in (0,1,7):
            return snow
        return [slate,slate,ash,steel,ice,dark,'WolfRose'][j]
    face.join(loops,ear_tint,facets=True)

nose(face,.149,3.008,1.008,'WolfLeather',ice,'Lash')
face.tube([(0,2.944,.968),(0,2.928,.941),(0,2.91,.911)],
          [.009,.008,.006],dark,sk)
expression_keys(face)
muzzle(Part,keyed_part,shade_layer,'Wolf',cage,cheek=snow,highlight='WolfSnow',
       chin=pearl,bridge=snow,width=.3,reach=.911,height=2.896,lift=.059,
       grin=.004,length=.122)

# Wind-swept forelock. A separate skin keeps the forehead clean under hats.
crest = Part('WolfCrest')
for x,z,dx,h in [(-.212,.26,-.193,.134),(.158,.33,.239,.102),(-.051,.367,.106,.191)]:
    crest.loft([(3.489,.083,.061,z+.121,x-.029),
                (3.615,.164,.143,z+.039,x),
                (3.743,.145,.116,z-.077,x+dx*.33),
                (3.735+h,.008,.014,z-.316,x+dx)],
               lambda j,i:[ash,slate,slate,dark,dark,steel,ash][i],sk,n=7)
crest.finish()

# Broad-tipped guard hairs and a continuous cream undercoat, weighted over
# three joints so that the tail unfurls as the hips turn.
plume = Part('WolfTail')
def pelt(j,i):
    if j>=9 or j==8 and i in (0,1,6,7,8,11):
        return dark
    if i in (7,8,9,10):
        return pearl if j<6 else ice
    if i in (6,11):
        return steel
    return slate if i in (1,2,3,4) else ash
feathered_tail(
    plume,
    [(0,1.541,-.225),(-.218,1.43,-.466),(-.565,1.326,-.587),
     (-.852,1.211,-.622),(-1.056,1.174,-.601),(-1.265,1.222,-.574),
     (-1.402,1.348,-.491),(-1.488,1.535,-.416),(-1.51,1.762,-.38),
     (-1.547,1.975,-.344),(-1.652,2.186,-.325)],
    [.134,.166,.218,.268,.333,.352,.347,.313,.255,.149,.015],pelt,
    ['Tail','Tail',{'Tail':.75,'Curl':.25},{'Tail':.43,'Curl':.57},
     'Curl',{'Curl':.81,'Tip':.19},{'Curl':.587,'Tip':.413},
     {'Curl':.312,'Tip':.688},'Tip','Tip','Tip'],
    .89,{},
)
