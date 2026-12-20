"""Editable training morphs for the street rig. Coordinates use bind-space Y up."""
from math import sin, cos, pi


def band(y, center, half):
    """Smooth compact envelope. Endpoints stay pinned even in a combined pose."""
    t=max(0, 1-abs(y-center)/half)
    return t*t*(3-2*t)


def sculpt_body(body):
    # One continuous chest surface. Dip the sternum between the two pecs,
    # draw the ribcage in at the waist, then taper into the neck.
    rings=[]
    for y,width,depth in [
        (1.51,.343,.239), (1.682,.369,.251), (1.836,.354,.266),
        (2.013,.395,.282), (2.109,.441,.289), (2.182,.467,.302),
        (2.286,.48,.316), (2.389,.468,.302), (2.46,.425,.277),
        (2.541,.306,.242), (2.67,.262,.241), (2.849,.256,.227),
    ]:
        ring=[]
        for i in range(20):
            a=i*pi/10
            x=width*sin(a)
            bulge=band(y,2.273,.202)*max(0,cos(a))
            line=band(abs(x),.169,.17)
            ring.append(body.vert((x,y-.024*line*bulge,depth*cos(a)+.025*line*bulge),'Chest'))
        rings.append(ring)

    def bib(j,i):
        half=[1,1,2,2,3,3,3,3,2,2,2][j]
        return 'Sand' if min(i,19-i)<half else 'Cocoa'
    body.join(rings,bib,facets=True)


def sculpt_arms(arms,side,k):
    # The upper and lower arm share loops across the elbow. This includes
    # the exposed shoulder of the basketball jersey and the bare torso.
    upper,hinge,lower='Arm'+k,'Elbow'+k,'Sleeve'+k
    rings=[]
    for y,width,depth,offset,weight in [
        (1.348,.117,.102,0,'Paw'+k),
        (1.497,.13,.114,0,lower),
        (1.568,.128,.126,0,lower),
        (1.718,.157,.157,.012,lower),
        (1.804,.161,.161,.011,{lower:.76,hinge:.24}),
        (1.882,.144,.139,-.004,{lower:.27,hinge:.73}),
        (1.932,.139,.139,-.016,hinge),
        (2.007,.149,.151,-.009,{upper:.71,hinge:.29}),
        (2.085,.162,.169,.001,upper),
        (2.154,.177,.181,.002,upper),
        (2.227,.173,.176,-.002,upper),
        (2.284,.182,.183,0,{upper:.95,'Chest':.05}),
        (2.336,.201,.196,0,{upper:.86,'Chest':.14}),
        (2.388,.202,.184,0,{upper:.73,'Chest':.27}),
        (2.435,.188,.169,0,{upper:.52,'Chest':.48}),
        (2.478,.165,.143,0,{upper:.34,'Chest':.66}),
        (2.516,.121,.113,0,{upper:.16,'Chest':.84}),
        (2.54,.06,.076,0,'Chest'),
    ]:
        ring=[]
        for i in range(12):
            a=i*pi/6
            cap=band(y,2.577,.155)
            x=side*(.556-.139*cap)+width*sin(a)
            split=.01*side*sin(a)*band(y,2.204,.13)-.018*side*sin(a)*band(y,2.425,.146)
            split+=.027*sin(a*2+y*7)*band(y,1.763,.19)
            ring.append(arms.vert((x,y+split,depth*cos(a)+offset),weight))
        rings.append(ring)
    arms.join(rings,'Cocoa',facets=True)


def grip_paws(body,thumbs,obj):
    """Curl the finger pads around the shaft and oppose the thumb above it."""
    fingers={i for face,col in zip(body.faces,body.colors) if col=='Coal' for i in face}
    key=obj.shape_key_add(name='Grip',from_mix=False)
    for i,pt in enumerate(key.data):
        x,d,y=pt.co
        if i in fingers:
            pt.co=(x, -.181+.89*(y-1.279), 1.304-.95*(d+.127)-.28*(y-1.279))
        elif i in thumbs['L'] or i in thumbs['R']:
            # Keep the thumb root embedded through a full equipment grip.
            pt.co=(x*1.081,d-.017,y+.004)


def arm_form(point,fit,flex=False):
    # Taper the wrist and the elbow joint. A bent biceps contracts toward
    # the shoulder. The triceps stays longer on the back of the arm.
    x,d,y=point
    side=1 if x>0 else -1
    dx=x-side*.556
    front=max(0,min(1,.5-d/.195))
    biceps=band(y,2.146,.236)*front
    if flex:
        point.x+=fit*dx*.12*biceps
        point.y-=fit*.055*biceps
        point.z+=fit*.021*biceps
        return
    triceps=band(y,2.194,.229)*(1-front)
    delt=band(y,2.379,.174)
    forearm=band(y,1.743,.165)
    point.x+=fit*dx*(.374*biceps+.328*triceps+.246*delt+.129*forearm)
    point.y+=fit*(d*(.148*forearm+.206*delt+.202*triceps)-.045*biceps)
    point.z+=fit*.049*band(y,2.486,.143)


def chest_form(point,bare):
    x,d,y=point
    # Keep waist, pocket mouths, zipper pulls and collar points stationary.
    if not 2.001<y<2.537:
        return
    shoulder=band(y,2.309,.228)
    pec=band(y,2.269,.251)
    point.x+=x*.10*shoulder
    point.y+=d*(.117*pec)
    if bare and d<0:
        pec*=band(abs(x),.189,.169)
        point.y-=.034*pec
        point.z-=.023*pec


def fit_garment(part,obj,fit_stitches):
    """Carry badges, front plackets and their shadows with the fabric."""
    key=obj.shape_key_add(name='Power',from_mix=False)
    for i,vertex in enumerate(key.data):
        if i in part.pins:
            continue
        weights=part.weights[i]
        if any(b.startswith('Arm') for b in weights):
            arm_form(vertex.co,.73)
        elif 'Chest' in weights or part.name=='Hood' and any(b.startswith('Cord') for b in weights):
            chest_form(vertex.co,False)
    fit_stitches(part,key)


def leg_form(point,side,fit):
    # Calf peak is higher behind the shin. Leave the ankle and shoe cuff
    # unchanged. The pocket gussets expand together with the outer thigh.
    x,d,y=point
    calf=band(y,.77,.14)
    quad=band(y,1.174,.304)
    dx=x-side*.285
    point.x+=fit*dx*(.167*calf+.083*quad)
    point.y+=fit*d*(.171*calf+.102*quad)-.012*fit*quad


def fit_builds(objects):
    # All keys are relative to Basis. Mixing strength and stride never
    # overwrites an existing pose, accessory or garment correction.
    for name in ['Body','Forearms','Sleeves','VarsityArms','Thermal',
                 'Cargos','Pockets','Shorts','Wide','Taper']:
        obj=objects.get(name)
        if obj is None:
            continue
        if not obj.data.shape_keys:
            obj.shape_key_add(name='Basis')
        if name=='Body':
            key=obj.shape_key_add(name='Power',from_mix=False)
            for v in key.data:
                chest_form(v.co,True)
        elif name in ['Forearms','Sleeves','VarsityArms','Thermal']:
            fit={'Forearms':1,'Thermal':.66,'Sleeves':.58,'VarsityArms':.46}[name]
            for key_name in ['Power','Flex']:
                key=obj.shape_key_add(name=key_name,from_mix=False)
                for v in key.data:
                    arm_form(v.co,fit,key_name=='Flex')
            # Keep the cap fully inside the short sleeve in raised poses.
            if name=='Forearms':
                key=obj.shape_key_add(name='Sleeved',from_mix=False)
                for v in key.data:
                    x,d,y=v.co
                    taper=min(1,max(0,(y-2.013)/.164))
                    v.co.x-=(x-(.556 if x>0 else -.556))*.62*taper
                    v.co.y-=d*.62*taper
                    v.co.z-=max(0,y-2.251)*.64
        else:
            fit={'Shorts':1,'Taper':.89,'Wide':.45}.get(name,.61)
            key=obj.shape_key_add(name='Stride',from_mix=False)
            for i,v in enumerate(key.data):
                group=obj.vertex_groups[obj.data.vertices[i].groups[0].group].name
                if group.startswith(('Shin','Knee','Thigh')):
                    leg_form(v.co,1 if group.endswith('R') else -1,fit)
