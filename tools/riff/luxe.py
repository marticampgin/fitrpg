"""Secret Agent, Old Money, Heavy Metal and Beach Club on the shared rig.

Run via atelier.py -- luxe <output directory>. Keep the first three swatches
of each pattern in sync with client/src/luxe.js. Metal, lining and stitching
are intentionally separate so a color choice preserves all the hardware.
"""
from luxe_tops import agent, cable, rocker, aloha
from luxe_bottoms import trousers, board_shorts, chain
from luxe_lasts import loafers, stompers, slides


def samples(palette, roughness=.76, metal=0):
    for name,color in palette.items():
        fabric(name,color,roughness,metal)


samples({
    'AgentWool':'23364c', 'AgentEdge':'677f93', 'AgentShadow':'131e32',
    'LuxePoplin':'fff6e2', 'LuxeShade':'bbbfc7',
    'CableYarn':'f0d7b1', 'CableRib':'ffedca', 'CableTrim':'1d5449',
    'ChinoCotton':'be895b', 'ChinoTurn':'e9b880', 'ChinoSeam':'885634',
    'AlohaLinen':'117e84', 'AlohaBloom':'ff644d', 'AlohaLeaf':'78e1be',
    'AlohaSun':'ffdb57', 'AlohaTank':'fff4d7',
    'BoardTwill':'eb5746', 'BoardBand':'ffd675', 'BoardSide':'a82f35',
    'LuxeThread':'e8ca94', 'LuxeRubber':'151421', 'LuxeTread':'292736',
    'LuxeCork':'bd8455', 'LuxeSaddle':'663829', 'LuxeLeather':'47252a',
    'LuxeCanvas':'fff0d3', 'LuxePunch':'100f19',
})
samples({
    'MetalHide':'242233', 'MetalBolt':'f53a41', 'MetalEdge':'484356',
    'StageBoot':'242331', 'StageThread':'ff633e', 'StageToe':'433e50',
    'AgentTie':'bd162d', 'AgentSilk':'ed4350',
    'PennyHide':'8d402c', 'PennyApron':'b75c39', 'PennyBand':'5a291f',
    'SlideBand':'e86d36', 'SlideStitch':'ffe48e', 'SlideEdge':'993827',
}, .47)
samples({'AgentLens':'192237','AgentGlass':'557c96','LuxeGleam':'b6e4ff'}, .245,.12)
samples({'ChronoBand':'33252b','ChronoDial':'174451'},.46,.08)
samples({
    'ChronoBezel':'efb751',
    'AgentFrame':'e3b66b', 'LuxeNickel':'c0ced9', 'LuxeGold':'f7c25a',
    'LuxeSilver':'f7f8fb', 'LuxeSteel':'777f99',
    'ChainAlloy':'b9c9d8', 'ChainFace':'edfaff', 'ChainSide':'677186',
}, .33,.36)

agent()
cable()
rocker()
aloha()
trousers()
board_shorts()
chain()
loafers()
stompers()
slides()
