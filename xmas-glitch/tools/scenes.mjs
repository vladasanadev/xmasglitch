import {test} from './browser.mjs'
const views={
 ministry:[-4.113,13.42,1,-.041,-.023,0,'driver'],
 deliver:[-6.582,12.617,0,.501,.003,0,'driver'],
 deliverG:[-6.582,12.617,1,.501,.003,0,'driver'],
 address:[-6.266,10.491,0,.739,.035,0,'bead'],
 addressG:[-6.266,10.491,1,.739,.035,0,'bead'],
 engine:[-6.202,9.797,1,1.625,-.128,0,'tread'],
 pressure:[-6.413,10.512,1,1.214,-.074,0,'axle'],
 bluebook:[-6.641,8.199,1,1.849,-.039,0,'driver'],
 radiator:[-2.447,11.45,0,-.605,.031,0,'driver'],
 mirrorW:[-3.207,10.478,0,-.622,-.079,0,'bead'],
 wheelW:[-2.546,9.983,0,-1.324,.029,0,'tread'],
 hackney:[-1.474,11.861,0,-.738,-.029,0,'driver'],
 carriageG:[-1.474,11.861,1,-.738,-.029,0,'driver'],
 bead:[-3.443,10.889,0,-.65,.128,0,'bead'],
 beadG:[-3.443,10.889,1,-.65,.128,0,'bead'],
 treadW:[-2.653,9.272,0,-1.663,-.038,0,'tread'],
 treadG:[-2.653,9.272,1,-1.663,-.038,0,'tread'],
 axle:[-1.269,10.759,0,-1.024,-.115,0,'axle'],
 axleG:[-1.269,10.759,1,-1.024,-.115,0,'axle'],
 plough:[-4.078,13.471,0,-.026,-.012,0,'driver'],
 leftCab:[1.231,-4.666,0,2.079,.013,0,'driver'],
 carSide:[-1.33,7.435,0,-1.642,-.056,0,'driver'],
 lastPost:[6.99,-9.711,0,-.99,-.179,0,'postal7'],
 lastPostG:[6.99,-9.711,1,-.99,-.179,0,'postal7'],
 lastPost2:[4.73,-10.847,0,-1.033,-.203,0,'postal6'],
 lastPost2G:[4.73,-10.847,1,-1.033,-.203,0,'postal6'],
 lastPost3:[-10.612,-13.057,0,-1.389,-.177,0,'postal0'],
 lastPost3G:[-10.612,-13.057,1,-1.389,-.177,0,'postal0'],
 lastPost4:[5.827,-10.81,0,-1.094,-.186,0,'postal6.6'],
 lastPost4G:[5.827,-10.81,1,-1.094,-.186,0,'postal6.6'],
 glisten:[5.672,-10.715,0,-1.044,-.088,0,'postal7'],
 glistenG:[5.672,-10.715,1,-1.044,-.143,0,'postal7'],
 volt:[-4.481,-11.353,1,.974,-.199,0,'postal7'],
 sparks:[4.791,-10.488,0,-1.06,-.14,0,'postal6'],
 intake:[-1.813,-13.416,1,1.673,-.983,0,'postal7'],
 skiff:[3.651,-11.581,1,-.969,-.49,0,'postal7'],
 sideG:[-.693,-8.93,1,.026,-.402,0,'postal7'],
 westMailG:[-11.631,-13.03,1,-1.313,-.337,0,'postal0'],
 arcLamp:[8.462,-14.633,1,-1.543,-.313,0,'postal7'],
 lamplighter:[5.179,-10.183,0,-.874,-.138,0,'postal7'],
 lamplighterG:[5.179,-10.183,1,-.874,-.333,0,'postal7'],
 carriage:[-.723,-8.376,0,.042,-.061,0,'postal7'],
 westMail:[-11.631,-13.03,0,-1.313,-.117,0,'postal0'],
 eastMail:[12.618,-12.795,0,1.272,-.134,0,'postal14'],
 doorMail:[-19.46,-12.797,0,-.097,-.398,0,'postal0'],
 mailPassing:[2.4,-8.25,0,-.362,-.051,0,'street7'],
 mailPassingG:[2.4,-8.25,1,-.362,-.151,0,'street7'],
 track:[4.01,-14.914,0,-1.507,-.171,0,'postal5'],
 buckle:[0,15,0,-.111,.083,0,'grain'],buckleG:[0,15,1,-.111,.083,0,'grain'],
 coatG:[0,15,1,.473,.039,0,'coat'],armG:[0,15,1,1.671,.064,0,'coat'],
 weatherG:[0,15,1,2.752,.012,0,'coat'],comet:[0,15,1,-.914,.511,0,'cape'],
 crumbs:[1.044,12.123,0,.443,.129,0,'dove0'],pied:[1.044,12.123,0,-.832,.119,0,'dove1'],
 takeoff:[.83,11.67,0,0,-.061,0,'dove2'],wings:[.659,10.996,0,.062,-.076,0,'dove3'],
 pauseWing:[.659,10.996,1,.062,-.076,0,'dove3'],rookery:[2.008,11.472,0,.331,-.529,0,'dove4'],
 pathA:[.403,13.63,0,0,.035,0,'dove5'],pathB:[1.003,12.39,0,0,.035,0,'dove6'],pathC:[1.119,12.19,1,0,.035,0,'dove7'],
 beforePhone:[0,15,0,.018,-.021,0,'screening'],beforeG:[0,15,1,.018,-.021,0,'screening'],
 dialShaft:[2.241,9.674,0,-.85,-.206,0,'screening'],dialShaftG:[2.241,9.674,1,-.85,-.206,0,'screening'],
 lookUp:[-1.47,13.63,0,-.849,-.268,0,'screening'],lookUpG:[-1.47,13.63,1,-.849,-.268,0,'screening'],
 afterShaft:[-1.47,13.63,0,-.849,-.268],afterShaftG:[-1.47,13.63,1,-.849,-.268],
 palace:[-2.517,9.527,0,-1.57,-.42],palaceG:[-2.517,9.527,1,-1.57,-.42],
 lens:[-3.745,9.328,0,-1.594,-.629,0,'zoom'],lensG:[-3.745,9.328,1,-1.594,-.629,0,'zoom'],
 reel:[-4.711,17.34,0,-.549,-.353],reelG:[-4.711,17.34,1,-.549,-.353],
 mill:[-3.82,12.74,0,-1.071,-.262],millG:[-3.82,12.74,1,-1.071,-.262],
 alpine:[-6.5,10,0,-1.57,-.079],alpineG:[-6.5,10,1,-1.57,-.079],
 swan:[-8.79,8.657,0,-1.41,-.147,0,'zoom'],swanG:[-8.79,8.657,1,-1.41,-.147,0,'zoom'],
 northern:[-3.11,-4.63,0,-1.242,-.329],eastern:[3.28,-4.23,0,1.196,-.31],
 basinHotel:[-3.78,18.268,0,-1.858,-.247],quayHotel:[4.12,19.781,0,1.932,-.23],
 shut:[-7.09,-17.56,0,-1.798,-.221],sanctum:[6.31,-14.73,0,1.163,-.257],
 westerly:[-1.75,21,0,-.51,-.187],easterly:[1.79,21,0,.69,-.186],

 speedA:[.017,13,0,.912,.057,0,'gait0'],speedB:[.017,13,0,1.371,.057,0,'gait1'],speedC:[.017,13,0,1.731,.057,0,'gait2'],speedD:[.017,13,0,2.016,.057,0,'gait3'],
 fresh:[.123,12.76,0,.029,.46,0,'trail'],flurry:[.123,12.76,0,-.41,.145,0,'step'],
 slush:[.12,13,0,-.48,.153,0,'step'],slash:[.12,13,1,-.48,.153,0,'step'],
 tread:[1.25,11.401,0,.06,.463,0,'trail'],wake:[1.25,11.401,1,.06,.463,0,'trail'],
 skim:[1.022,14.1,0,-.096,.064,0,'skim'],skimG:[1.022,14.1,1,-.096,.064,0,'skim'],
 firWest:[-9.8,6.834,0,.362,-.31,0,'spruce'],firWestG:[-9.8,6.834,1,.362,-.31,0,'spruce'],
 firEast:[1.7,4.27,0,-.657,-.306,0,'spruce'],firEastG:[1.7,4.27,1,-.657,-.306,0,'spruce'],
 tip:[-3.261,4.18,0,-.227,-.877,0,'topper'],tipG:[-3.261,4.18,1,-.227,-.846,0,'topper'],
 wineGlass:[-6.614,-1.812,0,.245,-.198,.264,'ornament'],drop:[-4.644,-2.41,0,.091,-.188,.42,'ornament'],
 garnet:[-5.499,-2.401,0,.283,-.338,1.426,'ornament'],dropLine:[-4.703,-2.48,0,-.177,-.28,1.308,'ornament'],
 solstice:[1.891,4.647,0,-.656,-.377,0,'arrival'],solsticeG:[1.891,4.647,1,-.656,-.377,0,'arrival'],
 polar:[3.56,2.19,0,-.81,-.381,0,'arrival'],polarG:[3.56,2.19,1,-.81,-.381,0,'arrival'],
 ribbon:[-2.68,5.91,0,-.25,-.354,0,'arrival'],ribbonG:[-2.68,5.91,1,-.25,-.354,0,'arrival'],
 northPole:[-10.114,5.524,0,.348,-.364,0,'arrival'],northPoleG:[-10.114,5.524,1,.348,-.364,0,'arrival'],
 carol:[1.71,3.977,0,-.618,-.36,0,'spruce'],carolG:[1.71,3.977,1,-.618,-.36,0,'spruce'],
 starfall:[-2.51,4.25,0,-.296,-.349,0,'spruce'],rupture:[-2.51,4.25,1,-.296,-.349,0,'spruce'],
 bauble:[-5.87,-1.852,0,.013,-.416,0,'zoom'],baubleG:[-5.87,-1.852,1,.013,-.416,0,'zoom'],
 plinth:[-5.51,-.221,0,0,.071,0,'spruce'],plinthG:[-5.51,-.221,1,0,.071,0,'spruce'],
 gold:[-2.12,-1.97,0,-.671,-.608,0,'spruce'],goldG:[-2.12,-1.97,1,-.671,-.608,0,'spruce'],
 brassTag:[-5.27,-1.677,0,0,0,0,'keepsake-3.9'],brassTurn:[-5.27,-1.677,1,0,0,0,'keepsake-2.8'],
 toy:[-5.27,-1.677,0,0,0,0,'village-0.6'],toy2:[-5.27,-1.677,0,0,0,0,'village-2.05'],toy3:[-5.27,-1.677,0,0,0,0,'village-3.03'],toy4:[-5.27,-1.677,0,0,0,0,'village-4.12'],toy5:[-5.27,-1.677,0,0,0,0,'village-5.17'],
 westTalk:[-2.4,1.21,1,0,0,0,'beat-recognition'],eastTalk:[-.86,2.94,1,0,0,0,'beat-recognition'],westYun:[-2.4,1.21,1,0,0,0,'beat-teasing'],
 recognition:[-1.46,4.11,1,0,0,0,'beat-recognition'],
 teasing:[-1.46,4.11,1,0,0,0,'beat-teasing'],
 searched:[-1.46,4.11,1,0,0,0,'beat-searched'],
 resolve:[-1.46,4.11,1,0,0,0,'beat-resolve'],
 handoff:[-1.46,4.11,1,0,0,0,'beat-handoff'],
 lost:[-1.46,4.11,1,0,0,0,'beat-lost'],
 flinch:[-1.46,4.11,1,0,0,0,'beat-flinch'],
 down:[-1.46,4.11,1,0,0,0,'beat-down'],
 afraid:[-1.46,4.11,1,0,0,0,'beat-afraid'],
 stay:[-1.46,4.11,1,0,0,0,'beat-stay'],
 porter:[-5.29,-226.944,0,-1.382,.0,6,'porter'],
 stand:[-3.514,-252.02,0,-1.294,.009,6,'zoom'],rack:[4.119,-252.48,0,1.49,.011,6,'zoom'],
 cloche:[-4.413,-227.416,0,-1.663,.132,6,'zoom'],ticker:[2.28,-226.29,0,.961,-.261,6,'zoom'],
 cloak:[6.51,-258.991,0,1.612,.334,6,'zoom'],cloth:[-5.837,-223.84,0,-1.477,.316,6,'zoom'],right:[4.873,-221.467,0,1.091,.172,6,'zoom'],
 gallery:[-4.02,-221.73,0,-1.032,-.244,6,'zoom'],galleryG:[-4.02,-221.73,1,-1.032,-.244,6,'zoom'],
 contactSeat:[-6.276,-222.541,0,-1.166,.287,6,'zoom'],westWindow:[-8.225,-221.544,0,-1.819,-.528,6,'zoom'],
 four:[-.068,-219.47,0,-.239,-.049,6],fourG:[5.914,-217.74,1,.192,-.097,6],
 counter:[-4.52,-225.822,0,-1.107,.124,6,'zoom'],hall:[-3.981,-229.62,0,-.301,-.126,6],hub:[2.94,-218.3,0,.36,-.412,6,'zoom'],
 highRail:[3.79,-236.344,0,.683,-.137,6,'zoom'],centre:[-.013,-240.51,0,.009,-.194,6],
 trolley:[4.981,-242.731,0,1.246,.043,6,'zoom'],passage:[-4.513,-246.52,0,-.247,-.087,6],coffees:[-5.378,-252.043,0,-1.248,-.094,6,'zoom'],
 junction:[.219,-267.1,0,3.34,-.11,6],returnGate:[-7.512,-266.247,1,3.211,-.28,6],
 drip:[1.98,14,0,-.21,.56,0,'zoom'],downpour:[1.98,14,1,-.21,.56,0,'zoom'],paving:[.06,11,0,.1,.234,0,'zoom'],pavingG:[.06,11,1,.1,.234,0,'zoom'],boots:[-3.094,23.41,0,Math.PI,0,0,'skates'],bootsG:[-3.094,23.41,1,Math.PI,0,0,'skates'],skateSide:[-2.187,24.6,0,2.113,0,0,'skates'],
 packet:[-21.246,19.566,0,.131,.139,0,'court'],portmail:[21.472,-12.729,1,.029,.021,0,'yard'],
 brassbell:[-1.403,36.116,1,Math.PI,.13,-1.752,'plaque'],answered:[-1.398,36.137,1,Math.PI,.093,-1.752,'solved'],
 cutA:[-1.542,36.144,0,3.1416,.08,-1.752,'cross0'],cutB:[-1.542,36.144,1,3.1416,.08,-1.752,'cross0'],cutC:[-1.542,36.144,0,3.1416,.08,-1.752,'cross1'],cutD:[-1.542,36.144,1,3.1416,.08,-1.752,'cross1'],cutE:[-1.542,36.144,0,3.1416,.08,-1.752,'cross2'],cutF:[-1.542,36.144,1,3.1416,.08,-1.752,'cross2'],cutG:[-1.542,36.144,0,3.1416,.08,-1.752,'cross3'],cutH:[-1.542,36.144,1,3.1416,.08,-1.752,'cross3'],cutI:[-1.542,36.144,0,3.1416,.08,-1.752,'cross4'],cutJ:[-1.542,36.144,1,3.1416,.08,-1.752,'cross4'],
 boats:[-1.542,36.144,0,3.016,.401,-1.752,'drift'],boatsG:[-1.542,36.144,1,3.016,.401,-1.752,'drift'],
 skipper:[-.449,35.866,0,-1.561,.037,-1.75,'zoom'],roller:[-1.384,35.966,0,-1.79,.142,-1.75,'zoom'],pilot:[.254,31.267,0,4.116,-.183,-1.98,'zoom'],
 foredeck:[-1.542,34.992,0,2.644,.049,-1.75],foredeckG:[-1.542,34.992,1,2.644,.049,-1.75],davit:[4.263,30.974,0,3.961,-.19,-1.98,'zoom'],
 embankment:[3.91,23.83,0,3.136,.34],embankmentG:[3.91,23.83,1,3.136,.34],bridge:[1.71,25.234,0,3.869,.171,0,'zoom'],
 rivulet:[4.21,29.711,0,3.4,.175,-1.71,'zoom'],piles:[8.413,31.13,0,4.28,.22,-1.98,'zoom'],
 ferry:[3.605,31.968,0,4.107,.033,-1.98],ferryG:[3.605,31.968,1,4.107,.033,-1.98],
 mooring:[.539,32.43,0,3.988,.128,-1.98,'zoom'],mooringG:[.539,32.43,1,3.988,.128,-1.98,'zoom'],
 byWater:[7.937,32.223,0,3.319,.093,-1.98,'zoom'],byWaterG:[7.937,32.223,1,3.319,.093,-1.98,'zoom'],
 portside:[-4.632,31.38,0,3.44,-.068,-1.98,'zoom'],aft:[-1.768,35.193,0,1.396,.03,-1.75],helm:[-.412,36.21,0,3.26,.004,-1.75,'zoom'],
 starboard:[-2.617,37.411,0,2.246,.016,-1.75,'zoom'],deck:[-2.617,36.745,0,.137,-.083,-1.75],
 swell:[-1.494,36.92,0,3.54,.216,-1.75,'zoom'],swellG:[-1.494,36.92,1,3.54,.216,-1.75,'zoom'],
 flare:[0,15,0,0,0,0,'study0'],sun:[0,15,0,0,0,0,'study1'],faint:[0,15,0,0,0,0,'study2'],winter:[0,15,0,0,0,0,'study3'],radiant:[0,15,1,0,0,0,'study0'],
 wicket:[21.624,3.216,1,.202,-.093,0,'zoom'],parcelPort:[21.624,3.216,0,.202,-.093,0,'zoom'],flank:[12.213,3.079,0,1.566,-.135],flankG:[12.213,3.079,1,1.566,-.135],ash:[15.42,2.02,0,2.315,.165,0,'zoom'],closeDoor:[22.08,-1.347,1,3.03,-.091],serviceExit:[17.478,3.071,0,-1.581,-.059],yardDoor:[19.432,-13.182,0,1.78,-.062],annexWest:[-13.977,-13.75,0,-1.436,-.008],leftAlley:[-13.791,.977,0,-1.657,-.068],attic:[-16.512,18.714,0,-1.552,-.091],kitchen:[18.846,18.119,1,1.524,-.014],
 service:[9.876,2.907,0,1.56,-.053],serviceG:[9.876,2.907,1,1.56,-.053],granary:[14.615,3.149,0,1.165,-.121],lane:[-9.53,.629,0,-1.591,-.027],yard:[11.434,-13.844,0,1.617,-.119],yardG:[11.434,-13.844,1,1.617,-.119],corner:[7.175,4.365,0,.883,-.021],fish:[9.611,18.832,0,1.463,-.052],unfold:[17.471,-13.203,0,-1.674,-.226],
 oak:[4.195,7.333,0,.606,-.323],oakG:[4.195,7.333,1,.606,-.323],bole:[6.471,4.881,0,.943,.017,0,'zoom'],oaklamp:[-4.039,4.943,0,-1.713,-.423],catkins:[6.36,4.811,0,.988,-.677,0,'zoom'],bank:[.311,17.813,0,2.837,-.159],
 detail:[0,15,0,2.973,-.028,0,'cape'],fall:[0,15,0,-2.528,-.043,0,'cape'],thread:[0,15,0,-1.861,.135,0,'cape'],tuck:[0,15,0,2.638,.011,0,'cape'],hairline:[0,15,0,1.756,-.081,0,'cape'],shadow:[0,15,0,3.136,.271,0,'cape'],ear:[0,15,0,-1.334,.057,0,'cape'],
 horology:[4.107,-7.46,0,1.554,-.058,0,'zoom'],gears:[5.614,-7.355,0,1.58,.251,0,'zoom'],clocks:[3.709,-7.74,0,1.481,.019],dolls:[-6.72,14.734,0,-1.608,.131,0,'zoom'],bread:[-6.827,8.696,0,-1.55,.183,0,'zoom'],baker:[-3.71,9.739,0,-1.37,-.051,0,'zoom'],
 apples:[7.749,-10.017,0,.014,-.021,.113],stall:[7.032,-10.045,0,.014,-.021,.113],backoff:[7.437,-10.772,0,.014,-.021,.113],fruit:[6.517,-8.413,0,-1.57,-.021,.113],
 frontDoor:[12.74,-5.976,0,1.725,.037,.131],frontDoor2:[12.819,-6.144,0,1.293,.037,.13],postEntry:[11.114,-6.078,0,1.28,-.021,.115],postShadow:[12.738,-4.309,0,1.97,-.021,.128],pane:[13.025,-6.922,0,1.571,-.021,.137],panes:[12.633,-6.839,0,1.571,-.021,.137],foyer:[-12.72,-4.922,0,-1.67,-.021,.124],col:[-11.016,-6.642,0,-1.092,.114,.127],
 boothSide:[1.817,8.017,0,-1.413,-.021,0],boothRear:[2.779,7.041,0,.015,.023,0],
 sweep:[-1.043,4.376,1,0,-.021,0,'sweep'],shroud:[-1.741,4.781,1,0,-.021,0,'shroud'],halo:[.627,3.57,1,0,-.021,0,'halo'],arc:[-1.676,4.669,1,.078,-.021,0,'arc'],crown:[4.784,-3.121,0,.242,-.023,0,'zoom'],shawl:[7.676,4.408,0,-.4,.037,0,'zoom'],earmuffs:[-7.559,11.259,0,.006,.109,0,'zoom'],donor:[-3.018,20.854,0,-.77,.042,0,'zoom'],
 gondola:[0,22.89,0,Math.PI,-.261],gondolaA:[0,20.58,0,3.01,-.166],cable:[0,24.75,0,Math.PI,-.354,0,'zoom'],cab:[3.984,-73.69,0,-.377,-.34,6,'zoom'],tram:[-6.21,-69.16,0,.32,-.182,6],tramE:[6.891,-72.87,0,-.321,-.322,6],terminus:[-3.23,24.76,0,2.224,-.356,0,'zoom'],
 patrol0:[0,15,1,.018,-.021,0,'patrol0'],patrol1:[0,15,1,.018,-.021,0,'patrol1'],patrol2:[.12,9,1,.051,-.08,0,'patrol2'],patrol3:[-.87,4.7,1,.066,-.123,0,'patrol3'],patrol4:[3.3,3.6,1,-.196,-.12,0,'patrol4'],chopper:[-.17,7,1,.21,-.439,0,'zoom'],fans:[4.47,4.01,1,-1.004,-.557,0,'zoom'],
 arrival:[0,15,0,.012,-.021,0,'arrive1'],arrive2:[0,15,0,.012,-.021,0,'arrive2'],arrive3:[0,15,0,.012,-.021,0,'arrive3'],arrive4:[0,15,0,.012,-.021,0,'arrive4'],arrive5:[0,15,0,.012,-.021,0,'arrive5'],
 mist:[2.196,9.088,0,.311,-.011,0,'mist'],mistG:[2.196,9.088,1,.311,-.011,0,'mist'],fogline:[0,15,0,-1.67,-.055,0,'cape'],menu:[0,15,0,0,.13,0,'menu'],menuG:[0,15,1,0,.13,0,'menu'],
 van:[-2.018,14.47,0,-.531,.091],postal:[-2.627,12.391,0,-.823,.157,0,'zoom'],taxi:[2.603,3.46,0,.571,.17,0,'zoom'],motor:[1.58,-5.52,0,2.46,.082],cyber:[-2.16,13.99,1,-.416,.121],metal:[2.635,2.727,1,.481,.164,0,'zoom'],tilt:[0,15,0,.071,.002],low:[0,15,0,-.069,-.056],rise:[0,15,0,.129,-.088],slope:[-1.181,15.14,0,.181,.046],street:[0,15,0,.018,-.021],dark:[0,15,1,.018,-.021],blade:[5.11,6.407,0,.546,-.661],orrery:[0,-9.788,0,0,-.554],hour:[-.402,-10.61,0,0,-.718,0,'zoom'],hourG:[-.402,-10.61,1,0,-.718,0,'zoom'],side:[0,15,0,1.49],alley:[0,15,1,1.49],river:[0,15,0,Math.PI],
 touch0:[-1.41,4.02,1,0,0,0,'touch0'],touch1:[-1.41,4.02,1,0,0,0,'touch1'],touch2:[-1.41,4.02,1,0,0,0,'touch2'],touch3:[-1.41,4.02,1,0,0,0,'touch3'],touch4:[-1.41,4.02,1,0,0,0,'touch4'],touch5:[-1.41,4.02,1,0,0,0,'touch5'],touch6:[-1.41,4.02,1,0,0,0,'touch6'],
 arm:[0,15,0,1.671,.064,0,'coat'],ink:[0,15,0,-1.161,-.065,0,'coat'],strap:[0,15,0,2.752,.012,0,'coat'],torso:[0,15,0,3.145,.056,0,'coat'],leather:[0,15,0,.473,.039,0,'coat'],back:[0,15,0,0,-.02,0,'cape'],profile:[0,15,0,1.341,-.035,0,'cape'],frontHair:[0,15,0,3.132,.044,0,'cape'],nape:[0,15,0,-.772,-.236,0,'cape'],leftEar:[0,15,0,-1.67,-.055,0,'cape'],knot:[0,15,0,-.914,.511,0,'cape'],
 vowel:[2.196,9.088,0,.311,-.011,0,'vowel'],breathe:[2.196,9.088,0,.311,-.011,0,'parted'],speak:[2.196,9.088,0,.311,-.011,0,'speak'],speakG:[2.196,9.088,1,.311,-.011,0,'speak'],closeLids:[2.196,9.088,0,.311,-.011,0,'eyelids'],portrait:[2.127,9.91,0,.311,-.011,0,'vesper'],face:[2.196,9.088,0,.311,-.011,0,'vesper'],faceG:[2.196,9.088,1,.311,-.011,0,'vesper'],faceL:[3.867,8.33,0,0,0,0,'vesper'],
 reply:[-1.46,4.11,1,0,0,0,'reply'],answer:[-1.874,4.94,1,0,0,0,'reply'],sis:[-1.46,4.11,1,0,0,0,'nell'],rook:[16.2,-5.63,0,0,0,0,'rook'],guard:[-4.7,-226,0,0,0,6,'porter'],host:[19.53,10.44,0,0,0,0,'bar'],
 dial:[2.196,9.088,0,.311,-.011,0,'dial'],dialG:[2.196,9.088,1,.311,-.011,0,'dial'],
 bays:[2.4,10.737,0,1.62,-.527],baysG:[2.4,10.737,1,1.62,-.527],window:[-9.17,-3.565,0,-1.561,-.056],watches:[-9.628,-3.19,0,-1.537,-.02,0,'zoom'],hotel:[-6.35,11.637,0,-1.968,-.157],
 handset:[2.196,9.088,0,.311,-.011,0,'zoom'],handsetG:[2.196,9.088,1,.311,-.011,0,'zoom'],lamp:[7.431,4.236,0,.356,-.336],seat:[-2.12,4.209],phone:[1.92,9.59,0,.32,.083],call:[1.92,9.59,1,.32,.083],pair:[-1.89,4.94,1,.018,-.021],double:[-2.1,5.18,1,.018,-.021],pairFront:[.33,6.305,1,.018,-.021],pairBack:[-3.61,4.821,1,.018,-.021],bench:[-1.4,4.06,1,-.21],tree:[-3.4,.78,0,-.31,-.217],near:[-5.44,-1.84,0,.129,-.101],
 square:[0,0],rain:[0,0,1],front:[-8.16,-5.94,0,-1.57],
 shop:[-16.36,-6.01,0,-1.57],shopG:[-16.36,-6.01,1,-1.57],bells:[-20.89,-5.94,0,-1.57],
 east:[7.6,-5.05,0,1.57],post:[15.32,-5.19,0,.33],cafe:[16.34,11,0,1.51],cafeG:[16.34,11,1,1.51],tea:[18.84,9.32,0,.366,.411,0,'zoom'],parcel:[15.205,-1.511,0,-.21,.216,0,'zoom'],um:[5.485,6.487,0,.559,.06,0,'zoom'],lantern:[5.257,-4.386,0,.17,.374,0,'zoom'],shaft:[7.53,6.916,0,-.46,-.453,0,'zoom'],oil:[6.074,-4.466,0,-.53,.289,0,'zoom'],bar:[20.43,10.448,0,1.714,.093,0,'zoom'],office:[17.421,-6.223,0,-.302,.207,0,'zoom'],roll:[18.013,-4.732,0,1.521,-.064],desk:[-16.917,-7.354,0,-.152,.224,0,'zoom'],clock:[-15.387,-4.211,0,2.911,-.194,0,'zoom'],record:[23.69,10.571,0,1.875,-.053,0,'zoom'],
 springLock:[-.62,-21.942,0,0,.064,0,'seal'],part:[.371,-22.489,0,0,.04,0,'part'],open:[-.084,-22.577,0,0,.04,0,'released'],teahouse:[-5.28,-20.58,0,-.221,-.066],teaWindow:[-6.275,-22.58,0,.237,-.059,0,'zoom'],annexDesk:[9.321,-22.20,0,.096,.047,0,'zoom'],switchboard:[5.53,-21.6,1,.016,-.111],switchboardW:[8.196,-21.42,0,.211,-.091],annex:[-9.54,-17.355,0,-.244,-.207],annexG:[9.54,-17.355,1,.244,-.207],bay:[-9.02,-21.93,0,-.148,-.108],spire:[-5.5,-318,0,-1.21,-.11,6,'arena'],flue:[-6.546,-68.37,0,-.93,-.29,6],plume:[-6.546,-68.37,1,-.91,-.27,6],ridge:[-5.67,-70.61,0,.542,-.231,6,'zoom'],dawn:[-5.67,-70.61,1,.542,-.231,6,'zoom'],eiger:[-5.67,-70.61,0,-.686,-.244,6,'zoom'],range:[-5.67,-70.61,0,-1.226,-.156,6,'zoom'],basin:[-7.02,-55.2,0,-1.79,.333,6],basinG:[-7.02,-55.2,1,-1.79,.333,6],gasworks:[-4.52,-70.911,1,.682,-.241,6],castle:[-4.52,-70.911,0,.682,-.241,6],gate:[0,-14.71,0,0,-.21],lock:[0,-14.71,1,0,-.21],stairs:[-.82,-34,0,0,-.197,2.1],arcade:[0,-28,0,0,-.095],stairG:[0,-35,1,0,-.19,2.51],west:[-6.51,-52,0,.287,.175,6],eastG:[7.06,-51,1,-.19,.061,6],beam:[0,-58.81,0,0,.079,6],launch:[0,-68.86,0,0,.117,6],upper:[0,-46,0,0,.13,6],train:[0,-72,1,0,.198,6],
 flight:[0,0,1,-1.94,.1,6,4],tunnel:[0,0,1,.03,.072,6,4.32],vault:[0,0,1,.13,-.194,6,2.31],peak:[0,0,1,-.066,.145,6,7.45],glide:[0,0,1,.04,.117,6,10.7],dock:[0,0,1,0,.117,6,13.5],car:[0,-82.6,1,0,.092,6],platform:[0,-217,0,0,.13,6],counter:[-4.89,-226.66,0,-1.36,.04,6],board:[4.37,-229,0,1.493,.113,6],hall:[0,-244,0,0,-.05,6],news:[-2.94,-254,0,-1.683,.061,6],reversal:[0,-264,0,Math.PI,-.13,6],choir:[0,-277,0,0,-.082,6],choirG:[0,-277,1,0,-.082,6],apse:[0,-286,0,0,-.221,6],organ:[0,-290,1,0,-.183,6],altar:[-.72,-293,0,.24,-.028,6],sides:[-5.91,-286.69,0,-1.37,-.121,6],glass:[-5.71,-282,0,-2.296,.017,6],pedal:[-3.16,-281.34,0,-.999,.213,6],climax:[0,-308,1,0,.031,6,'arena'],tower:[0,-307,0,0,-.134,6,'arena'],stag:[.135,-315,0,.018,-.102,6,'arena'],attack:[-6.81,-311.65,0,.615,.133,6,'attack'],lockG:[9.583,-311.274,1,-.938,.118,6,'attack'],bell:[-7.45,-310.79,0,-.527,.047,6,'arena'],end:[1.39,-329.5,0,-.572,-.138,6,'end']
}
const only=process.env.ONLY?.split(',')||Object.keys(views)
for(const key of only)if(!views[key])throw Error('Unknown camera '+key)
await test(async(p,shot)=>{
 await p.waitForFunction(()=>window.review?.ready,{},{timeout:45000})
 await p.evaluate(()=>window.review.freeze())
 if(process.env.AGE)await p.evaluate(t=>{window.scoutAge=t},+process.env.AGE)
 if(process.env.FADE)await p.evaluate(s=>window.review.view.lens.fadingScale=s,+process.env.FADE)
 if(process.env.RELIEF!=null)await p.evaluate(amt=>{for(const c of window.review.view.cities)c.floor.uniforms.uRelief.value=amt},+process.env.RELIEF)
 if(process.env.OCC!=null)await p.evaluate(amt=>window.review.view.lens.contact.strength=amt,+process.env.OCC)
 if(process.env.SAMPLES)console.log(await p.evaluate(samples=>{
  const {view:v}=window.review
  const c=v.renderer.getContext()
  for(let t of v.lens.views){t.dispose();t.samples=samples}
  return [...c.getInternalformatParameter(c.RENDERBUFFER,c.RGBA16F,c.SAMPLES)]
 },+process.env.SAMPLES))
 if(process.env.MASK){
  const data=await p.evaluate(()=>{
   const {hero}=window.review.view.cast
   const colors=[0x79bf26,0xf7134b,0x59eaf4,0x4121d9,0x91042f,0x299543,0x7523bc,0x747713,0xaa8e6c,0x12655e,0x314b66]
   const out=[]
   hero.body.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    if(!m.isMeshStandardMaterial)return
    const n=o.geometry.attributes.position.count
    const index=out.length
    const tint=o.isSkinnedMesh?0x002be4:n===676?0xe1001a:m.userData.dermal?0x9aff0d:colors[index%11]
    out.push([n,tint.toString(16)])
    o.material=m.clone()
    o.material.map=null;o.material.color.set(tint)
    o.material.emissive.set(tint)
    o.material.vertexColors=false;o.material.emissiveIntensity=.893
   })
   return out
  })
  console.log(data)
 }
 // Meter the components separately in a fixed shot. Static irradiance stays in 'base'.
 if(process.env.SOURCES)await p.evaluate(()=>{
  const v=window.review.view,stage=v.portrait,draw=stage.draw.bind(stage),hemi=v.hemi.intensity
  stage.draw=(...args)=>{
   v.hemi.intensity=hemi
   draw(...args)
   const u=stage.uniforms,m=window.source
   if(m==='full')return
   if(m!=='world')for(const [k,lights] of Object.entries({edge:[v.edge],fill:[v.fill],sky:[v.hemi,v.rim,v.key],lamps:v.bounce})){
    if(m!==k)for(const l of lights)l.intensity=0
   }
   if(m!=='key'&&m!=='stage')u.uPortraitC.value.multiplyScalar(0)
   if(m!=='bounce'&&m!=='stage')u.uBounceHue.value.multiplyScalar(0)
   if(m!=='rim'&&m!=='stage'){u.uHairBack.value.w=0;const t=u.uStrip.value;t.set(0,0,0,t.w)}
  }
 })
 for(const name of only)for(const src of process.env.SOURCES?.split(',')||['']){
  if(src)await p.evaluate(k=>window.source=k,src)
  const stats=await p.evaluate(async ([x,z,w=0,yaw=0,pitch=.055,y=0,mode])=>{
   const {game:g,view:v}=window.review
   Object.assign(g,{x,y,z,world:w,age:9.51,heading:Math.PI-yaw,started:true})
   g.ride=0;g.aboard=false;g.flags={gate:z< -24,call:true,arrived:z< -208}
   g.dialogue=null;g.dialStarted=null;g.launched=null;g.crossing=false
   if(['skates','court','yard','plaque','solved'].includes(mode)){
    if(mode==='solved')g.flags.ferryman=true
    g.act()
    if(!g.dialogue)throw Error('Location '+mode+' got '+g.nearby?.id)
    g.dialogue.time=1.439
   }
   if(mode==='drift'||String(mode).startsWith('cross')){
    g.flags.ferryman=true
    g.crossing=mode!=='drift'
    g.launched=g.age-(g.crossing?[.72,1.52,3.7,5.13,6.51][+mode[5]]:8.186)
   }
   if(['sweep','shroud','halo','arc'].includes(mode))g.age=({sweep:8.212,shroud:9.43,halo:8.41,arc:11.738})[mode]
   if(String(mode).startsWith('study')){g.age=[.119,2.75,14.76,21.303][+mode[5]];mode='menu'}
   if(String(mode).startsWith('patrol'))g.age=[9.51,3,0,16,23.76][+mode[6]]
   if(String(mode).startsWith('arrive'))g.age=[0,1,3.2,6.4,15,23.7][+mode[6]]
   if(['seal','part','released'].includes(mode)){
    g.scene({id:'gate',x:0,y:1.44,z:-24.2},[['Yun','…'],['Mei','…'],['Watch','…']])
    if(mode!=='seal'){
     g.next();g.next()
     g.unlock=g.age-(mode==='part'?1.218:2.813)
    }
    g.dialogue.time=mode==='seal'?1.187:g.age-g.unlock
   }
   if(String(mode).startsWith('touch')){
    g.scene({id:'nell',x:-2.16,z:2.94,y:1.49},[['The bench','…']])
    g.dialogue.time=[0,.56,.941,1.2,1.42,1.77,2.54][+mode[5]]
   }
   const turn=mode==='reply'
   if(turn)mode='nell'
   const saying=mode==='speak'?.839:mode==='parted'?.205:mode==='vowel'?.477:0,eyes=mode==='eyelids'
   if(saying||eyes)mode='vesper'
   if(typeof mode==='string'&&/^(keepsake|village)-/.test(mode)){
    if(mode.startsWith('village'))g.flags.primed=true
    g.act()
    if(!g.dialogue?.globe)throw Error('Missed the gift')
    g.dialogue.time=+mode.split('-')[1]
    g.age+=g.dialogue.time
   }
   if(typeof mode==='string'&&mode.startsWith('beat-')){
    const [text,time,who='Mei']={
     recognition:['You look exactly the same.',.543],stay:['You look exactly the same.',1.527],
     teasing:['You got taller. That’s new.',.871,'Yun'],searched:['I watched them search the river.',2.184],
     resolve:['We’re getting you out.',1.016],handoff:['Listen to your watch.',1.183,'Yun'],
     lost:['And if I get lost?',1.317],flinch:['And if I get lost?',.428],
     down:['And if I get lost?',.681],afraid:['And if I get lost?',2.133]
    }[mode.slice(5)]
    g.scene({id:'nell',x:-2.16,y:1.54,z:2.94},[[who,text]])
    g.dialogue.time=time;g.dialogue.jaw=.128;v.cast.look=g.heading
   }
   if(mode==='mist'){g.age=8.876;mode='vesper'}
   if(mode==='dial'){g.scene({id:'phone',x:2.8,z:8,y:1.46},[['Telephone','...']]);g.dialStarted=g.age-1.17;g.dialogue.time=1.17}
   if(['vesper','nell','rook','bar','porter'].includes(mode)){
    const [x,y,z]=({vesper:[2.8,1.46,8],nell:[-2.16,1.49,2.94],rook:[17.63,1.54,-7.02],porter:[-6.09,7.42,-226.96],bar:[21.21,1.54,10.76]})[mode]
    g.scene({id:mode==='vesper'?'phone':mode,x,y,z},[['Mei','...'],[mode==='vesper'?'Mei':mode,'...']])
    if(saying)g.dialogue.jaw=saying
    if(eyes)for(let i=0;i<5500;i++){g.age+=.001;v.cast.hero.face(g);if(v.cast.hero.body.mouth.node.children.find(k=>k.morphTargetInfluences?.length>=5)?.morphTargetInfluences[0]>.96)break}
    g.dialogue.n=turn?0:1;g.dialogue.time=1.743;v.cast.look=turn?Math.atan2(x-g.x,z-g.z):g.heading
   }
   g.boss=null;g.hounds=[];g.plate=-1;g.echo=null;g.ride=0
   if(['arena','attack','end'].includes(mode)){
    Object.assign(g.flags,{choir:true,harmony:true,porter:true,ticket:true})
    if(mode!=='end')g.boss={x:0,z:-319.5,y:6,heading:Math.atan2(x,z+319.5),hits:w,t:1.23,since:4,lock:mode==='attack',aim:{x,z},realm:w,strike:2.03,inCircle:mode==='attack'}
    else g.flags.silence=true
   }
   if(typeof mode==='number'){
    g.spawn('train');g.learn('ticket')
    for(let i=0;i<mode*60;i++)g.advance(1/60)
    if(!g.aboard)throw Error('Train lost')
   }
   g.floor=g.space.support(g,g.x,g.y+.24,g.z)
   if(g.floor)g.y=g.floor.top
   v.rig.reset();v.rig.yaw=yaw;v.rig.pitch=pitch
   v.cast.rime.exposure.set(w?.001:.691,w?.947:.101,11.3,w)
   if(/^(postal|street)\d/.test(mode)){
    const {firstRun,stepTram}=await import('/src/adventure/postline.js')
    g.tram=firstRun(g.space)
    g.age=Number(mode.match(/\d+.?\d*/)[0])
    v.loft.reset()
    for(let i=0;i<g.age*120;i++){stepTram(g,1/120);v.loft.update(g,1/120,false)}
    if(mode.startsWith('postal'))v.rig.photo={distance:.82,lift:-.473,shoulder:0,fov:38,aperture:.622,focus:5.016,hideHero:true}
   }
   if(mode==='grain'){
    g.heading=Math.PI
    v.rig.photo={distance:.661,lift:-.044,shoulder:0,fov:34,aperture:1.7,focus:.548,hideHero:false}
   }
   if(mode==='coat'){g.heading=Math.PI;v.rig.photo={distance:1.129,lift:-.053,shoulder:.0,fov:37,aperture:2,focus:1.02}}
   if(mode==='cape'){
    g.heading=Math.PI
    v.rig.photo={distance:.84,lift:.334,shoulder:.0,fov:33,aperture:3,focus:.74}
   }
   if(mode==='screening'||mode==='menu')g.flags.call=false
   if(String(mode).startsWith('gait')){
    g.gait=[0,.123,.225,.426][+mode[4]];g.ground=true;g.speed=6.8;g.heading=Math.PI
    v.rig.photo={distance:3.25,lift:-.311,shoulder:0,fov:37,aperture:2.1,focus:3.25}
   }
   if(mode==='skim')v.rig.photo={distance:1.193,lift:-1.004,shoulder:0,fov:46,aperture:1.13,focus:3,hideHero:true}
   if(mode==='step'||mode==='trail'){
    const floor=v.cities[w].floor
    floor.reset();v.spray.reset()
    Object.assign(g,{floor:{kind:'street'},speed:0,land:.831,heading:Math.PI})
    if(mode==='trail'){
     for(let i=9;i>=0;i--){
      floor.step({...g,z:z+.612*i,age:g.age-.35*i-.317})
     }
     v.rig.photo={distance:3.179,lift:-.644,shoulder:.004,fov:39,aperture:0,focus:2.1}
    }else{
     v.cue('land',g)
     g.age+=.126
     v.rig.photo={distance:1.267,lift:-1.083,shoulder:.004,fov:29,aperture:1.79,focus:1.19}
    }
   }
   if(mode==='arrival')g.age=18.6
   if(window.scoutAge)g.age=window.scoutAge
   if(mode==='arrival'||mode==='spruce'||mode==='topper')v.rig.photo={distance:1.107,lift:.114,shoulder:0,fov:mode==='topper'?14:53,aperture:0,focus:4,hideHero:true}
   if(mode==='ornament')v.rig.photo={distance:.82,lift:y+.122,shoulder:0,fov:38,aperture:1.61,focus:.981,hideHero:true}
   if(['tread','axle','bead','driver'].includes(mode)){
    const [lift,distance,fov]=({tread:[-1.06,.762,37],axle:[-1.11,1.277,39],bead:[-.132,.723,31],driver:[-.442,1.431,38]})[mode]
    v.rig.photo={distance,lift,shoulder:0,fov,aperture:0,focus:2,hideHero:true}
   }
   if(mode==='zoom')v.rig.photo={distance:.963,lift:.192,shoulder:.083,fov:34,aperture:0,focus:2,hideHero:true}
   v.lastWorld=w;v.phase=1
   const dove=String(mode).startsWith('dove')
   if(dove){
    const shot=Number(mode[4]),t=[0,0,.382,.672,2.09,.426,.77,.77][shot]
    v.loft.reset()
    v.loft.age=[2.114,1.726,2.141,2.471,3.871,2.131,2.491,2.491][shot]-t
    const n=Math.ceil(120*t)
    for(let i=0;i<n;i++)v.loft.update({...g,world:0,x:1.019,z:12},t/n,false)
    if(shot<2)v.rig.photo={distance:.794,lift:-1.129,shoulder:0,fov:32,aperture:1.6,focus:.82,hideHero:true}
    else if(shot<5)v.rig.photo={distance:shot===4?2.317:2.837,lift:shot===4?-.018:shot===2?-.531:.189,shoulder:0,fov:shot===4?46:39,aperture:1.197,focus:shot===4?7.81:3.81,hideHero:true}
   }
   function draw(dt){v.draw(g,dove?0:dt,mode==='menu')}
   draw(.117);await new Promise(requestAnimationFrame)
   for(let wait=0;wait<8;wait++){draw(.015);await new Promise(requestAnimationFrame)}
   const r=v.renderer
   r.info.autoReset=false;r.info.reset();draw(.016)
   const result=[r.info.render.calls,r.info.render.triangles,r.info.memory.geometries,r.info.programs.length]
   r.info.autoReset=true
   return result
  },views[name])
  console.log(name,...stats);await shot((process.env.PREFIX||'')+name+(src?'-'+src:''))
 }
},{width:Number(process.env.WIDTH||1440),height:Number(process.env.HEIGHT||810),touch:!!process.env.TOUCH})
