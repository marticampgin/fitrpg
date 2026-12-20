"""Goldie. A sunny retriever with feathered ears and an easy open grin."""
from canine import skull_half, cheek_folds, expression_keys, muzzle, nose, feathered_tail
from eyes import sockets

for swatch, color in {
    'DogHoney':'edaa58','DogBiscuit':'ffcf82','DogGold':'f7b55c',
    'DogMaple':'ca7835','DogToffee':'a84d24','DogRusset':'813b26',
    'DogButter':'ffe5ab','DogIvory':'fff0c8','DogIris':'a4521e',
    'DogAmber':'ffbf49','DogChocolate':'482634','DogHide':'362034','DogPink':'ff7974',
}.items():
    fabric(swatch,color,.34 if swatch in ('DogHide','DogIris') else .79)

cage = [
    [(0,2.616,.305),(.169,2.632,.234),(.282,2.668,.144),(.347,2.68,-.029),
     (.309,2.694,-.175),(.252,2.721,-.311),(.153,2.744,-.329),(0,2.758,-.352)],
    [(0,2.74,.56),(.167,2.75,.485),(.466,2.803,.371),(.533,2.808,.161),
     (.517,2.805,-.135),(.426,2.827,-.318),(.265,2.848,-.456),(0,2.859,-.495)],
    [(0,2.952,.811),(.169,2.984,.713),(.489,2.966,.494),(.613,2.972,.223),
     (.594,2.979,-.162),(.522,3.019,-.353),(.299,3.055,-.496),(0,3.076,-.561)],
    [(0,3.128,.706),(.112,3.087,.644),(.428,3.068,.514),(.639,3.103,.241),
     (.633,3.133,-.142),(.547,3.151,-.347),(.325,3.176,-.514),(0,3.185,-.601)],
    [(0,3.257,.606),(.067,3.234,.617),(.378,3.212,.55),(.636,3.206,.267),
     (.652,3.244,-.137),(.573,3.271,-.363),(.313,3.3,-.515),(0,3.304,-.59)],
    [(0,3.43,.563),(.126,3.446,.551),(.399,3.456,.454),(.608,3.392,.228),
     (.612,3.397,-.119),(.511,3.442,-.346),(.302,3.475,-.472),(0,3.495,-.576)],
    [(0,3.595,.46),(.191,3.579,.453),(.378,3.58,.366),(.53,3.549,.185),
     (.53,3.553,-.093),(.43,3.598,-.308),(.288,3.615,-.414),(0,3.627,-.463)],
    [(0,3.767,.149),(.104,3.769,.133),(.185,3.761,.073),(.217,3.744,.022),
     (.206,3.751,-.086),(.17,3.758,-.183),(.092,3.769,-.23),(0,3.772,-.249)],
]
honey, biscuit, gold = 'DogHoney','DogBiscuit','DogGold'
maple, toffee, russet = 'DogMaple','DogToffee','DogRusset'
butter, ivory, dark = 'DogButter','DogIvory','DogChocolate'
colors = [
    [butter,butter,butter,biscuit,honey,honey,maple],
    [ivory,ivory,butter,biscuit,honey,honey,maple],
    [ivory,ivory,biscuit,honey,honey,honey,honey],
    [butter,gold,honey,honey,honey,maple,honey],
    [biscuit,honey,honey,gold,gold,honey,honey],
    [gold,gold,honey,honey,gold,honey,gold],
    [gold,gold,gold,honey,honey,gold,gold],
]
eyes = sockets(
    Part,keyed_part,'Dog',mask=honey,iris='DogIris',accent='DogAmber',
    brow=russet,rim=russet,lid=honey,lower=gold,limbus=dark,
    bridge=[biscuit,butter,biscuit,gold,honey,maple,gold,gold],
    mid=3.218,pitch=-.006,width=.17,top=.123,bottom=.104,neutral=.078,drop=.086,
    color=(.097,.105),pupil=(.074,.089),lidWidth=.02,xbias=.016,gaze=.016,
    points=[(.145,3.375,.609),(.209,3.433,.577),(.301,3.441,.527),
            (.437,3.388,.468),(.304,3.397,.549),(.229,3.394,.589)],
)

face = Part('Dog')
for s,k in sides:
    locks = {(1,3):((.632,2.791,.076),[biscuit,honey,butter,butter])}
    rows = skull_half(face,cage,colors,s,locks)
    cheek_folds(face,rows,s,locks)
    eyes(face,s,k,rows)
    # A heavy rounded fold drapes over the cheek. Let the ear hinge
    # underneath the crown, so the roots stay put as the ends swing.
    rings = []
    cross = [(-.29,.99),(.279,.91),(.817,.54),(1,-.018),(.92,-.62),
             (.438,-1),(-.232,-.983),(-.83,-.663),(-1,.132),(-.719,.657)]
    for y,x,z,w,d,hinge in [
        (2.748,.709,.167,.056,.075,1.),
        (2.802,.761,.142,.135,.194,1.),
        (2.934,.791,.112,.167,.259,1.),
        (3.17,.756,.103,.154,.312,.97),
        (3.301,.704,.061,.142,.281,.83),
        (3.396,.611,.032,.14,.233,.52),
        (3.454,.522,.008,.116,.174,.26),
        (3.432,.421,-.018,.081,.083,.05),
    ]:
        row = []
        for u,v in cross[::s]:
            raise_tip = .045*max(0,(3.18-y)/.47)
            p = (s*(x+w*u), y+hinge*(.067*u-.076*v)+raise_tip*(.36*s-u), z+d*v)
            row.append(face.vert(p, {'Ear'+k:hinge, sk:1-hinge}))
        rings.append(row)
    def ear_tint(j,i):
        i = i if s>0 else (8-i)%10
        if j==0:
            return toffee if i in (0,1,2,8,9) else russet
        if j>=4 and i in (1,2,3):
            return honey
        return [maple,maple,toffee,maple,toffee,toffee,russet,russet,toffee,maple][i]
    face.join(rings,ear_tint,facets=True)

nose(face,.154,2.998,.929,'DogHide',butter,'Lash')
face.tube([(0,2.949,.904),(0,2.921,.876),(0,2.898,.853)],
          [.009,.008,.006],dark,sk)
expression_keys(face)
muzzle(Part,keyed_part,shade_layer,'Dog',cage,cheek=ivory,highlight=ivory,
       chin=butter,bridge=butter,width=.297,reach=.85,height=2.883,lift=.069,
       grin=.099,length=.053,freckle=maple,tongue_color='DogPink',fang=False)

# The soft cowlick breaks towards one temple rather than a central crest.
crest = Part('DogCrest')
for x,z,dx,h in [(-.193,.328,.277,.067),(.105,.281,.311,.037),(-.042,.415,.315,.112)]:
    crest.tube([(x-.064,3.54,z-.004),(x-.019,3.637,z+.024),
                (x+dx*.226,3.694+h*.41,z),
                (x+dx*.617,3.706+h*.721,z-.089),
                (x+dx,3.731+h,z-.161)],
               [.057,.106,.112,.085,.008],
               lambda j,i:[gold,biscuit,honey,honey,maple,honey,gold,biscuit][i],sk,n=8)
crest.finish()

# Arch the upper surface into a waving pennant with a lighter, full fringe
# trailing along the underside. Each strip shares its neighbour's joints.
tail = Part('DogTail')
def tint(j,i):
    if j>=9:
        return ivory if i>5 else butter
    if i in (1,2,3,4):
        return honey
    if i in (0,5):
        return gold
    if i in (6,11):
        return biscuit
    return butter
feathered_tail(
    tail,
    [(0,1.532,-.22),(-.27,1.39,-.476),(-.594,1.251,-.593),
     (-.93,1.186,-.627),(-1.184,1.171,-.617),(-1.395,1.247,-.562),
     (-1.542,1.407,-.49),(-1.597,1.615,-.421),(-1.56,1.852,-.397),
     (-1.43,2.052,-.393),(-1.291,2.17,-.386),(-1.204,2.265,-.361)],
    [.118,.125,.146,.187,.219,.228,.218,.2,.166,.133,.085,.008],tint,
    ['Tail','Tail',{'Tail':.75,'Curl':.25},{'Tail':.39,'Curl':.61},
     'Curl',{'Curl':.71,'Tip':.29},{'Curl':.487,'Tip':.513},
     {'Curl':.202,'Tip':.798},'Tip','Tip','Tip','Tip'],
    .81,{2:.058,3:.066,4:.049,5:.038,6:.034},
)
