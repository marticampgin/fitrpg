for key,val in {
    'Barathea':'27263a','Noir':'151424','Lapel':'131324','Silk':'393750','Selvedge':'544c66',
    'Snow':'fff3df','Flannel':'c9b6aa','Claret':'b22145','Cherry':'ff334d','LilacGrey':'71677d',
    'Pin':'f8ba59','ShoeVamp':'201e2b','Patent':'161522','Lustre':'423c49','Havana':'795543',
    'Stripes':'171626','Onyx':'0e0e17','Wool':'282735','SeamLight':'373341',
    'Lash':'100c19','Light':'fff3da','Spark':'fffbed','Oat':'ebcab0','Coal':'1d1723','Tar':'191725',
    'Lip':'391e23','Tongue':'ed7b73','Nose':'231c23','Cocoa':'493740'
}.items():
    fabric(key,val,.29 if key=='Pin' else .45 if key in ['Lapel','Silk','Patent','ShoeVamp'] else .79, .32 if key=='Pin' else 0)

# A single-button, side-vented dinner jacket with natural shoulders. The
# inner shirt, pressed silk peak lapels and trim follow the chest mesh via
# barycentric pins. The front opening uses the same wrist target as Campus.
coat=Part('Dinner')
outline=[(1.397,.548,.425),(1.428,.555,.437),(1.57,.553,.439),(1.66,.56,.431),
         (1.722,.585,.438),(1.855,.584,.448),(1.948,.589,.45),(2.076,.599,.455),
         (2.205,.61,.45),(2.295,.619,.438),(2.407,.581,.389),(2.495,.497,.35),
         (2.54,.389,.325),(2.588,.307,.277)]
rings=[]
for j,(y,w,d) in enumerate(outline):
    row=[]
    for i in range(24):
        a=i*pi/12
        notch=(.09 if i==0 else (.064 if i in (9,15) else 0)) * max(0,1-(y-1.397)/.25)
        row.append(coat.vert((w*sin(a),y+notch,d*cos(a)),ch))
    rings.append(row)
coat.join(rings,lambda j,i: 'Noir' if j==0 or (i in [8,15] and j<3) else 'Barathea',facets=True)
tris=[(f[0],f[i],f[i+1]) for f in coat.faces for i in range(1,len(f)-1)]
shell=BVHTree.FromPolygons(coat.points,tris,all_triangles=True)
def surface(x,y,offset):
    hit,_,idx,_=shell.ray_cast((x,-1.,y),(0,1,0))
    assert hit is not None, (x,y,offset)
    tri=tris[idx]
    co=geometry.barycentric_transform(hit,*(V(coat.points[i]) for i in tri),
           V((1,0,0)),V((0,1,0)),V((0,0,1)))
    i=coat.vert((x,y,-hit.y+offset),ch)
    coat.pins[i]=list(zip(tri,co))
    return i
def pleat(pairs,colors,side=1,raised=0):
    # Work in rows, always from centre to outer edge.
    strips=[]
    for x1,y1,h1,x2,y2,h2 in pairs:
        row=[]
        for t in (0,.125,.51,.924,1):
            row.append(surface(side*(x1+(x2-x1)*t), y1+(y2-y1)*t,h1+(h2-h1)*t + raised*sin(t*pi)))
        strips.append(row)
    for j in range(len(pairs)-1):
        for i in range(4):
            q=[strips[j][i],strips[j][i+1],strips[j+1][i+1],strips[j+1][i]][::side]
            shade=colors if isinstance(colors,str) else colors[i]
            coat.face(q[:3],shade)
            coat.face([q[0],q[2],q[3]],shade)
    for idx in [0,-1]:
        for a,b in zip(strips,strips[1:]):
            p,q=a[idx],b[idx]
            coat.face([p,q,surface(coat.points[q][0],coat.points[q][2],-.006),
                        surface(coat.points[p][0],coat.points[p][2],-.006)][::side if idx==-1 else -side],
                        colors if isinstance(colors,str) else colors[idx])
    for row in [strips[0],strips[-1]]:
        for p,q in zip(row,row[1:]):
            coat.face([p,q,surface(coat.points[q][0],coat.points[q][2],-.007),
                       surface(coat.points[p][0],coat.points[p][2],-.007)],colors if isinstance(colors,str) else colors[0])
def button(x,y,w,h,top,lift=.04):
    circ=[]
    for r,depth in [(1,-.005),(1,lift-.007),(.75,lift)]:
        circ.append([surface(x+w*r*cos(i*pi/6),y+h*r*sin(i*pi/6),depth) for i in range(12)])
    coat.join(circ,lambda j,i:'Lapel' if not j else top)
pleat([(-.023,1.888,.014,.023,1.888,.014),(-.067,2.035,.014,.067,2.035,.014),
       (-.119,2.205,.019,.119,2.205,.019),(-.15,2.295,.022,.15,2.295,.022),
       (-.183,2.407,.021,.183,2.407,.021),(-.21,2.495,.021,.21,2.495,.021),
       (-.23,2.54,.021,.23,2.54,.021),(-.215,2.57,.021,.215,2.57,.021)], ['Flannel','Snow','Snow','Flannel'],raised=.006)
bowVerts=[]
for s,k in sides:
    pleat([(.0,1.873,.022,.031,1.882,.029),(.037,2.036,.025,.146,2.048,.038),
           ( .085,2.191,.036,.242,2.185,.044),(.121,2.295,.039,.327,2.295,.044),(.137,2.336,.039,.349,2.339,.042),
           (.184,2.435,.035,.444,2.474,.031)], ['Noir','Lapel','Silk','Selvedge'],s,.024)
    pleat([(.139,2.328,.053,.28,2.385,.072),(.188,2.446,.057,.368,2.488,.055),
           (.239,2.557,.039,.354,2.53,.036)],['Lapel','Lapel','Silk','Silk'],s,.024)
    pleat([(.049,2.357,.048,.125,2.285,.044),(.018,2.507,.05,.181,2.48,.058),
           (.119,2.565,.041,.199,2.542,.033)],'Snow',s,.008)
    # folded bow, tapered ends, silk folds
    first=len(coat.points)
    bow=[(.023,2.406,.522),(.157,2.351,.449),(.197,2.379,.423),
         (.193,2.512,.402),(.154,2.533,.41),(.026,2.478,.515)]
    bowloops=[]
    for scale,depth in [(.79,-.116),(1,0),(.883,.026),(.167,.055)]:
        bowloops.append([coat.vert((s*(.107+(x-.107)*scale),2.441+(y-2.441)*scale,z+depth),ch) for x,y,z in bow[::s]])
    coat.join(bowloops,lambda j,i: 'Onyx' if j==0 else 'Silk' if (j==1 or i%3==0) else 'Lapel',facets=True)
    coat.tube(sidepoints([(.046,2.445,.543),(.139,2.467,.484),(.176,2.481,.451)],s),
              [.009,.014,.003],'Onyx',ch)
    bowVerts.extend(range(first,len(coat.points)))
    pleat([(.019,1.498,.022,.035,1.492,.027),(.002,1.62,.023,.013,1.617,.024),
          (.001,1.852,.026,.008,1.859,.027)],'Noir',s)
coat.gem((0,2.442,.508),(.064,.062,.083),'Lapel',ch,8)
for y in [2.068,2.192,2.309]:button(.001,y,.014,.016,'Onyx',.042)
button(0,1.863,.043,.043,'Selvedge',.049)
button(0,1.863,.023,.023,'Onyx',.052)
# A double fold in the scarlet square sits in a slanted breast pocket.
pleat([(.269,2.17,.029,.356,2.184,.032),(.337,2.287,.039,.345,2.276,.043)],'Claret')
pleat([(.317,2.178,.026,.428,2.201,.029),(.411,2.259,.034,.417,2.255,.032)],'Cherry')
pleat([(.239,2.144,.046,.446,2.171,.04),(.239,2.18,.052,.446,2.216,.044)],'Silk')
# Dress shirt collar underneath the tie, including the back of the neck.
coat.loft([(2.447,.323,.306),(2.527,.327,.301),(2.599,.312,.294),(2.632,.28,.272)],'Snow',ch,n=16)
embroidery(coat,[(0,1.482),(0,2.5)],.0045,ch,'Noir',True)
for s in (-1,1):
    embroidery(coat,[(s*.341,1.468),(s*.342,1.665),(s*.312,1.884),(s*.347,2.275),(s*.378,2.413)],.005,ch,'Noir',True)
dress=tailor(coat)
knot=dress.shape_key_add(name="Straighten",from_mix=False)
for idx in bowVerts:
    a=knot.data[idx].co
    x,y=a.x,a.z-2.441
    a.x=x*cos(.186)-y*sin(.186)
    a.z=2.441+x*sin(.186)+y*cos(.186)
    a.y-=.019*abs(x)/.2
arms=Part('DinnerArms')
pants=Part('Pleats')
pants.loft([(1.214,.323,.258),(1.345,.478,.303),(1.52,.496,.335),(1.654,.418,.289)],'Wool','Pelvis',n=16)
for s,k in sides:
    radius=[.165,.168,.192,.202,.208,.2,.207,.215,.225,.236,.241,.234,.125]
    ys=[1.449,1.504,1.522,1.597,1.70,1.831,1.932,2.03,2.103,2.182,2.31,2.454,2.53]
    weights=elbow_weights(k)
    arms.loft([(y,r,r*1.04,0,(-.072 if i==12 else -.021 if i==11 else 0)*s)
               for i,(y,r) in enumerate(zip(ys,radius))],lambda j,i:['Snow','Noir','Barathea'][min(j,2)],
               lambda j:weights[j],.556*s,n=12)
    for y in (1.559,1.611,1.663):
        arms.gem((s*(.556+.188),y,.055),(.019,.017,.024),'Selvedge','Sleeve'+k,6)
    arms.gem((s*.718,1.477,.032),(.018,.021,.022),'Pin','Sleeve'+k,6)
    thigh,knee,shin='Thigh'+k,'Knee'+k,'Shin'+k
    rows=[(.269,.112,.112),(.349,.139,.135),(.396,.149,.143),(.405,.194,.179),
          (.439,.193,.18),(.537,.184,.174),(.719,.204,.195),(.819,.207,.201),
          (.93,.219,.209),(1.061,.234,.236),(1.241,.259,.26),(1.433,.283,.306),(1.585,.202,.209)]
    weights=[ankle(k,t) for t in [0,.02,.04,.05,.11,.44]]+[
        {shin:.85,knee:.15},{shin:.48,knee:.52},knee,
        {thigh:.58,knee:.42},thigh,{thigh:.91,'Pelvis':.09},{thigh:.45,'Pelvis':.55}]
    rows_out=[]
    for j,(y,w,d) in enumerate(rows):
        row=[]
        for a in [0,.195,.51,.89,1.22,1.457,1.656,1.92,2.26,2.61,2.92,pi,3.67,4.18,4.71,5.23,5.76,6.12]:
            dz=.013 if a==0 and j>=3 else 0
            hem=.034*cos(a) if j in [3,4,5] else 0
            row.append(pants.vert((s*(.285+w*sin(a)),y+hem,d*cos(a)+dz),weights[j]))
        rows_out.append(row[::s])
    pants.join(rows_out,lambda j,i:'Onyx' if j<=2 else 'Stripes' if i==(5 if s>0 else 11) or j==3 else 'Wool',facets=True)
for part in [arms,pants]:
    obj=part.finish()
    obj.shape_key_add(name='Basis')
    for key in (['Power','Flex'] if part is arms else ['Stride']):
        kg=obj.shape_key_add(name=key,from_mix=False)
        for v in kg.data:
            if part is arms:arm_form(v.co,.67,key=='Flex')
            else:leg_form(v.co,1 if v.co.x>0 else -1,.76)

# Black cap-toe dress shoes. The last is slimmer than a court sneaker,
# with a bevelled welt, separate heel, vamp, lace stay and faceted toe cap.
shoe=Part('Oxford')
for s,k in sides:
    x=.285*s
    foot='Foot'+k
    rings=[]
    def shoe_row(pts,t=0):
        points=pts+[(-w,y,z) for w,y,z in pts[-2:0:-1]]
        rings.append([shoe.vert((x+w,y,z),ankle(k,t)) for w,y,z in points])
    outline=[(0,.576),(.113,.557),(.199,.479),(.239,.305),(.23,.184),(.197,.042),
             (.194,-.104),(.18,-.21),(.123,-.286),(0,-.309)]
    for h,l,w in [(.0,.955,.934),(.034,.99,.986),(.071,1,1),(.083,.993,.99),(.103,.963,.955)]:
        shoe_row([(a*w,h+([.026,.018,0,0,.005,.021,.028,.028,.028,.029][i] if h<.071 else 0),b*l)
                  for i,(a,b) in enumerate(outline)])
    shoe_row([(0,.17,.549),(.098,.171,.525),(.184,.164,.452),(.211,.163,.311),(.209,.162,.178),(.184,.169,.059),(.178,.18,-.107),(.171,.202,-.197),(.115,.211,-.257),(0,.224,-.282)])
    shoe_row([(0,.218,.476),(.101,.221,.454),(.153,.222,.393),(.196,.227,.294),(.19,.233,.172),(.172,.248,.063),(.174,.246,-.089),(.158,.26,-.176),(.106,.256,-.234),(0,.274,-.257)])
    shoe_row([(0,.239,.333),(.092,.235,.328),(.137,.234,.319),(.163,.237,.267),(.171,.262,.167),(.17,.273,.072),(.173,.281,-.068),(.149,.283,-.141),(.11,.295,-.194),(0,.309,-.216)])
    shoe_row([(0,.249,.313),(.082,.246,.309),(.146,.241,.297),(.163,.24,.253),(.169,.267,.165),(.169,.278,.068),(.173,.294,-.069),(.151,.29,-.142),(.111,.303,-.192),(0,.312,-.215)])
    shoe_row([(0,.341,.201),(.065,.333,.194),(.099,.319,.19),(.122,.303,.161),(.164,.304,.104),(.172,.311,.035),(.179,.311,-.059),(.145,.317,-.143),(.097,.334,-.172),(0,.347,-.187)],.03)
    shoe_row([(0,.389,.15),(.057,.385,.145),(.087,.376,.133),(.12,.358,.116),(.152,.346,.091),(.17,.348,.022),(.16,.339,-.068),(.142,.347,-.128),(.094,.348,-.149),(0,.359,-.168)],.053)
    shoe.join(rings,lambda j,i: ['Onyx','ShoeVamp','Havana','Onyx','Patent','Patent','ShoeVamp','Onyx','ShoeVamp','Patent'][j],facets=True)
    shoe.loft([(0,.177,.142,-.158),(.018,.19,.146,-.158),(.061,.192,.146,-.158)],'Onyx',foot,x,n=10)
    for i in range(3):
        z=.262-i*.039
        y=.305+i*.033
        shoe.tube([(x-.091,y-.021,z-.026),(x-.068,y-.003,z-.003),(x,y,z+.004),(x+.065,y-.003,z-.003),(x+.09,y-.021,z-.026)],.009,'Lustre',foot,6)
    shoe.tube([(x-.18,.216,.318),(x-.124,.242,.337),(x,.249,.345),(x+.124,.242,.337),(x+.18,.216,.318)],.005,'Lustre',foot,5)
shoe.finish()
