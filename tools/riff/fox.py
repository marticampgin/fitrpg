for key,val in {
    'Quince':'dc5523','Russet':'b13122','Goldfur':'fc8a3d','Cream':'ffe6c4','Cinnamon':'742823',
    'Sable':'35212a','Butter':'ffc17b','Rose':'bb5656','FoxIris':'aa5926','Inkline':'291a26',
    'Blaze':'ed6831','Hearth':'ffad62','Peachfur':'ffcc9e',
    'Lash':'100c19','Light':'fff3da','Spark':'fffbed','Oat':'ebcab0','Coal':'1d1723','Tar':'191725',
    'Lip':'391e23','Tongue':'ed7b73','Nose':'231c23','Cocoa':'493740'
}.items():
    fabric(key,val,.29 if key in ['FoxIris','Nose'] else .79)

# Fox sockets share the gaze plane but have a steeper outer canthus, a narrow
# lower eyelid, a copper iris and a fitted crease below the auburn brow.
from eyes import sockets
eyes=sockets(Part,keyed_part,'Fox',mask='Quince',iris='FoxIris',brow='Cinnamon',
             bridge=['Quince','Cream','Cream','Goldfur','Quince','Blaze','Goldfur','Blaze'],
             lid='Quince',lower='Goldfur',width=.181,pitch=.046,neutral=.055,drop=.074,
             color=(.102,.11),pupil=(.081,.091),lidWidth=.026,xbias=.004,gaze=.017,
             points=[(.145,3.351,.621),(.236,3.425,.586),(.344,3.465,.527),
                     (.473,3.454,.415),(.354,3.407,.543),(.246,3.379,.596)])
face=Part('Fox')
face_rows=[
[(0,2.658,.29),(.135,2.674,.194),(.209,2.711,.088),(.243,2.725,-.032),(.217,2.731,-.198),(.177,2.749,-.271),(.092,2.765,-.317),(0,2.78,-.34)],
[(0,2.749,.557),(.138,2.754,.474),(.311,2.791,.328),(.533,2.844,.131),(.513,2.837,-.217),(.424,2.846,-.344),(.231,2.85,-.44),(0,2.874,-.47)],
[(0,2.945,.849),(.167,2.965,.708),(.397,3.018,.512),(.799,3.018,.14),(.664,3.054,-.157),(.545,3.082,-.345),(.297,3.099,-.492),(0,3.103,-.568)],
[(0,3.115,.744),(.123,3.075,.657),(.412,3.062,.528),(.747,3.123,.207),(.633,3.123,-.141),(.559,3.157,-.342),(.282,3.177,-.518),(0,3.168,-.594)],
[(0,3.268,.607),(.087,3.246,.618),(.376,3.23,.54),(.713,3.232,.244),(.646,3.249,-.137),(.531,3.266,-.369),(.305,3.292,-.52),(0,3.282,-.584)],
[(0,3.447,.568),(.161,3.433,.571),(.386,3.483,.472),(.618,3.38,.276),(.597,3.404,-.09),(.492,3.469,-.313),(.295,3.497,-.45),(0,3.484,-.545)],
[(0,3.632,.442),(.173,3.602,.463),(.377,3.588,.362),(.513,3.553,.191),(.523,3.574,-.082),(.394,3.602,-.296),(.258,3.638,-.396),(0,3.631,-.438)],
[(0,3.788,.126),(.091,3.784,.094),(.154,3.777,.068),(.184,3.754,.018),(.19,3.762,-.093),(.164,3.764,-.172),(.086,3.766,-.212),(0,3.782,-.228)]]
furcolors=[
 ['Cream','Cream','Cream','Peachfur','Peachfur','Peachfur','Quince'],
 ['Cream','Cream','Cream','Cream','Cream','Quince','Quince'],
 ['Cream','Cream','Cream','Cream','Goldfur','Quince','Russet'],
 ['Blaze','Blaze','Blaze','Blaze','Blaze','Quince','Quince'],
 ['Blaze','Goldfur','Quince','Quince','Goldfur','Blaze','Quince'],
 ['Blaze','Blaze','Blaze','Blaze','Quince','Quince','Blaze'],
 ['Goldfur','Blaze','Quince','Blaze','Quince','Quince','Quince']]
for s,k in sides:
    rows=[[face.vert(p,sk) for p in sidepoints(row,s)] for row in face_rows]
    for j in range(len(rows)-1):
        for i in range(7):
            if j in [3,4] and i in [1,2]:continue
            q=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]][::s]
            if (i+j)%2:q=q[1:]+q[:1]
            face.face(q[:3],furcolors[j][i])
            face.face([q[2],q[3],q[0]],furcolors[j][i])
    face.face(rows[0][::-s],'Peachfur')
    face.face(rows[-1][::s],'Blaze')
    # Tall black-tipped ear with a double return along the front edge.
    e='Ear'+k
    edge=[(.351,3.506,.16),(.643,3.315,.026),(.788,3.543,-.071),(.829,3.936,-.123),(.79,4.137,-.124),(.641,4.016,-.043),(.469,3.817,.063),(.366,3.677,.106)]
    loops=[]
    for r,d in [(.084,-.266),(.835,-.139),(1,-.005),(.9,.034),(.75,.052),(.53,.008),(.11,-.041)]:
        loops.append([face.vert((s*(.612+(x-.612)*r),3.657+(y-3.657)*r,z*r+d),e) for x,y,z in edge[::s]])
    def ear_tint(j,i):
        i=i if s>0 else (6-i)%8
        if i in (3,4) and j<=3:return 'Sable'
        return ['Quince','Russet','Blaze','Hearth','Sable','Rose'][j]
    face.join(loops,ear_tint,facets=True)
    # Turn a section of the cheek out using its own seam as a hinge.
    # This leaves a completely clean front plane in a three-quarter view.
    for j in [2,3]:
        a=rows[j][3]; c=rows[j][4]
        p=rows[j+1][3]; q=rows[j+1][4]
        tip=face.vert((s*(.899 if j==2 else .81),3.131 if j==2 else 3.282,.041 if j==2 else .004),sk)
        for ia,ib,col in [(a,c,'Peachfur'),(c,q,'Hearth'),(q,p,'Cream'),(p,a,'Cream')]:
            face.face([ia,ib,tip][::s],col if j==2 else 'Blaze' if col=='Cream' else 'Quince')
    eyes(face,s,k,rows)
face.loft([(2.879,.036,.038,.727),(2.951,.143,.097,.746),(3.042,.151,.124,.741),(3.115,.079,.101,.673),(3.157,.041,.046,.638)],lambda j,i: 'Cream' if j<2 else 'Goldfur',sk,n=10)
face.loft([(2.943,.029,.03,.89),(2.993,.09,.062,.885),(3.049,.124,.064,.874),(3.082,.071,.04,.851)],'Nose',sk,n=10)
face.gem((-.034,3.04,.936),(.026,.01,.006),'Cream',sk)
face.tube([(0,2.971,.906),(-.009,2.925,.894),(-.004,2.89,.866)],[.006,.009,.009],'Sable',sk)
muzzle(face)
mouth(fox=True)
crest=Part('FoxCrest')
for x,y,sweep,offset in [(-.115,3.667,-.276,-.07),(.045,3.685,.214,.026),(.174,3.665,.242,-.047)]:
    crest.loft([(y-.12,.072,.076,.443,x-.024),(y-.031,.139,.118,.407,x),(y+.075,.146,.114,.361,x+sweep*.14),(y+.193+offset,.008,.014,.261,x+sweep)],lambda j,i:['Blaze','Goldfur','Goldfur','Quince','Russet','Blaze'][i],sk,n=6)
crest.finish()
plume=Part('FoxTail')
plume.tube([(0,1.525,-.226),(-.251,1.313,-.479),(-.624,1.104,-.558),(-.926,1.028,-.573),(-1.178,1.073,-.571),(-1.393,1.254,-.54),(-1.475,1.546,-.505),(-1.46,1.806,-.431),(-1.513,2.079,-.403),(-1.702,2.29,-.377)],
    [.142,.174,.262,.312,.386,.402,.36,.279,.182,.014],
    lambda j,i: 'Cream' if j>=7 or (j==6 and i%3==0) else ('Hearth' if i in [1,2] and j>=3 else ('Russet' if i in (5,6) else 'Blaze')),
    lambda j:['Tail','Tail',{'Tail':.75,'Curl':.25},{'Tail':.41,'Curl':.59},'Curl',{'Curl':.56,'Tip':.44},{'Curl':.188,'Tip':.812},'Tip','Tip','Tip'][j],10,.94)
plume.finish()
