// Catalogue des modèles décor (données pures) : nom|largeur x|hauteur|profondeur z en cm, mesurés dans les fichiers ; « @préfixe » s'applique aux lignes suivantes.
// INT : assets/models/interiors/<nom>.glb · HH : assets/sources/household_fbx/<nom>.fbx (échelle 0,0018) · IND : assets/nouveau/abandoned_industrial_sampler/GLB/<nom>.glb
// TER : assets/nouveau/modular_terrain/<nom>.obj · MED : assets/sources/medieval_houses/House_Full_ordinar/<nom>.fbx
const P = (s) => { let pre = ''; const o = []; for (const l of s.trim().split('\n')) { if (l[0] === '@') { pre = l.slice(1); continue; } const a = l.split('|'); o.push({ n: pre + a[0], w: a[1] / 100, h: a[2] / 100, d: a[3] / 100 }); } return o; };
export const INT = P(`
@Bakery/CI_Bakery_
Baguette_Basket|31|58|30
BreadBasket_Wicker|42|12|32
BreadRack|100|176|42
BreadShelves_Wall|140|110|32
Bun_Tray|42|7|30
CakeBox_Stack|32|33|30
Cake_Stand|32|25|30
CashRegister|43|40|43
CookieJar|13|20|13
CoolingRack|46|5|33
Croissant_Tray|42|6|30
Cupcake_Tray|40|10|28
DeckOven|150|190|92
DisplayCounter_Glass|150|100|70
DoughMixer|56|127|87
Dough_Board|48|10|39
EggCrate|31|7|16
FlourBin|58|118|48
FlourSacks|62|36|72
FruitPie|24|5|23
Loaf_Braided|34|9|12
Loaf_Round|21|10|21
MeasuringJug|18|16|13
MenuBoard|90|72|4
MixingBowl_Whisk|26|20|26
OvenPeel|30|160|2
PaperBag_Stack|27|25|16
PriceBoard_Small|18|20|6
ProofingTrolley|64|160|54
RollingPin|44|6|6
SackTrolley|55|127|56
Scale|49|37|21
TillCounter|140|100|70
WorkTable_Floured|180|101|80
@Bathroom/CI_Bathroom_
Basin_Pedestal|58|94|47
BathCaddy|74|10|18
BathCandles|16|14|16
BathMat|70|2|50
BathSalts_Jars|23|14|9
BathStool|34|42|35
BathroomScale|32|8|32
Bathtub_Clawfoot|170|60|75
Bin_Small|26|36|31
Bottle_Set|22|17|6
LaundryHamper|50|64|38
LinenCabinet_Tall|54|180|42
MirrorCabinet|50|70|38
Mirror_Round|56|66|5
RobeHooks|49|83|17
RollBasket|51|34|30
RubberDuck|11|11|17
Sconce_Wall|37|23|15
ShowerRail|176|180|10
SoapDish|14|3|10
SpongeBrush_Set|30|4|16
StepStool|41|30|31
Toilet|44|78|74
ToiletRollHolder|16|8|11
ToothbrushCup|9|23|9
TowelRadiator|52|106|10
TowelRail_Towels|70|61|9
Towel_Stack|26|24|19
Vanity_Basin|98|101|51
WallShelf|60|32|16
@Bedroom/CI_Bedroom_
AlarmClock|11|12|4
Armchair_Reading|80|88|72
Bed_Double_LOD0|140|105|199
Bed_Double_LOD1|140|105|200
Bed_Single|90|90|200
BedsideTable_Drawer|46|58|40
BedsideTable_Round|42|49|41
BlanketChest|97|54|52
Blankets_Folded|63|23|45
BreakfastTray|50|22|32
Chest_Tall|79|111|45
CoatStand|43|180|40
Dresser_Mirror|114|154|52
Dresser_Stool|38|47|38
Hatbox_Stack|42|48|40
HotWaterBottle|17|7|24
JewelleryBox|20|21|24
KnittingBasket|37|42|42
Lamp_Bedside|30|46|29
LaundryBasket|50|57|46
Mirror_Floor|68|162|42
Pendant_Fabric|47|77|47
PerfumeBottles|19|13|6
PhotoFrame_Pair|29|15|10
PillowPile|60|28|47
Robe_Hook|67|80|18
Slippers|24|7|30
Suitcase_Old|61|24|42
Wardrobe_Double|116|201|64
Wardrobe_Narrow|72|154|60
WindowSeat|137|85|63
@Cafe/CI_Cafe_
BackShelf|140|202|39
BarShelf_Window|150|105|39
BarStool|38|75|38
BeanJars|46|35|15
BeanSacks|72|37|52
BoothBench|150|107|62
BudVase|9|27|9
CakeDome|34|38|34
Chair_Bistro|42|88|50
Chair_Lounge|67|86|68
CoatRack_Wall|90|58|17
CoffeeGrinder|30|51|27
CondimentCaddy|20|17|12
Counter_Corner|156|100|156
Counter_Straight|184|100|70
Cup_Saucer|20|8|17
Cup_Stack|14|11|10
EspressoMachine|63|48|61
LatteGlass|13|16|9
MenuBoard_Wall|92|64|8
MilkJug|16|14|16
NapkinHolder|13|11|13
NewspaperRack|43|106|10
PastryCase_Small|62|50|41
Pendant_Enamel|41|69|41
ServingTray|51|9|32
Sign_AFrame|50|84|35
SugarPourer|14|14|10
SyrupRack|42|33|14
Table_Bistro|60|75|60
Table_TwoSquare|72|75|72
Teapot|27|16|18
TipJar|14|17|14
UmbrellaStand|30|75|28
@Decor/CI_Decor_
Basket_Lidded|50|33|46
Basket_Open|41|26|41
Blind_Roman|94|122|10
Book_Row|21|24|15
Book_Stack|22|10|17
Bowl_Ceramic|22|8|22
CeilingLight_ThreeArm|52|20|47
Clock_Cuckoo|34|61|18
Clock_Round|36|36|5
Curtain_Cafe|122|57|4
Curtain_Long|215|223|13
Cushion_Round|40|13|40
Cushion_Square|48|16|48
Doormat|75|2|45
Frame_Cluster|67|68|2
Frame_Medium|46|62|3
Frame_Small|22|28|2
Jug_Tulips|31|34|20
Pendant_Glass|30|88|30
Plant_Cactus|16|18|13
Plant_FernStand|102|96|106
Plant_IvyShelf|28|32|29
Plant_Monstera|104|103|87
Plant_OliveTree|94|145|97
Plant_PothosHanging|45|92|45
Plant_SnakePlant|26|81|24
Plant_SucculentTrio|36|20|14
Radiator_Panel|90|72|10
Rug_BraidedOval|140|2|90
Rug_LargeRect|200|1|300
Rug_Round|160|1|160
Rug_Runner|70|1|242
Rug_Sheepskin|76|2|117
Rug_SmallRect|80|1|130
Sconce_Plain|14|16|17
ShoeRack|82|50|30
Socket_Plate|15|9|2
StorageBox_Pair|66|31|27
Switch_Plate|9|9|2
Vase_DriedFlowers|16|68|15
@Kids/CI_Kids_
Ball|20|20|20
BeanBag|70|38|68
Block_Pile|18|9|10
BunkBed|95|170|202
Chair|32|63|30
Cot|84|95|130
CotMobile|40|54|35
CrayonBox|12|14|8
CubbyShelf|90|80|32
Desk|80|56|50
Easel|72|116|48
GrowthChart|20|131|3
Kite_Wall|44|98|2
NightLamp_Mushroom|17|18|15
PictureBooks|23|20|30
PlayTent|104|118|105
PuppetTheatre|72|112|31
RockingHorse|89|79|28
SpinningTop|10|13|10
StackingRings|20|32|20
TeddyBear|38|37|34
ToyBasket|49|30|30
ToyBoat|14|29|26
ToyCar|20|9|12
ToyChest|77|46|48
ToyDinosaur|51|25|16
ToyDrum|23|20|28
ToyRabbit|30|45|29
TrainSet|73|11|46
Xylophone|35|5|27
@Kitchen/CI_Kitchen_
Base_0p4m|40|90|61
Base_0p6m|60|90|61
Base_Corner|90|90|90
Base_Drawer_0p6m|60|90|60
Base_Sink_1m|100|114|61
Chair|44|92|47
CuttingBoard_Bread|42|12|26
DishRack|46|26|24
DresserHutch|124|204|48
Fridge_Retro|70|150|70
FruitBowl|32|13|30
FryingPan|46|9|24
HerbPots|42|26|14
Kettle|27|23|20
KnifeBlock|12|27|19
MugTree|24|29|24
Pantry_Tall|60|215|61
PedalBin|27|43|32
Plate_Stack|26|11|26
PotRail|78|40|11
RangeCooker|100|96|68
RangeHood|100|75|54
Saucepan|29|13|16
Scale|20|20|20
SpiceRack|45|40|10
Stool|34|62|34
StorageJars|29|20|10
Table|140|75|80
TeaTowelRail|49|39|8
Toaster|28|23|15
UtensilCrock|14|28|14
WallCabinet_0p6m|60|70|34
WallClock|36|52|6
WallShelf_Open_0p6m|60|46|22
@Living/CI_Living_
Armchair_Wingback|90|108|92
BoardGame_Stack|28|15|26
Bookcase_Low|120|90|32
Bookcase_Tall_LOD0|90|200|34
Bookcase_Tall_LOD1|90|200|34
Candle_Cluster|23|17|20
CoffeeTable|110|42|60
Cushion_Pair|51|24|46
FireTools|23|74|23
Fireplace_Mantel|150|116|50
FloorCushion|72|17|72
Footstool|44|40|44
Frame_Landscape|100|72|4
Lamp_Floor|42|160|42
Lamp_Table|30|48|30
LogBasket|50|34|30
MagazineRack|38|40|28
MantelClock|26|20|10
PetBed|78|14|60
Piano_Stool|62|55|38
Piano_Upright_LOD0|147|125|60
Piano_Upright_LOD1|147|125|60
Pouf|51|40|51
RecordCabinet|90|109|48
RecordCrate|36|33|33
RockingChair|53|108|90
SideTable|45|60|47
Sideboard|160|85|47
Sofa_Loveseat|145|88|90
Sofa_ThreeSeat_LOD0|200|84|90
Sofa_ThreeSeat_LOD1|200|84|90
TeaSet_Tray|46|14|32
Throw_Draped|61|9|40
ValveRadio|34|34|22
WallShelf|80|28|20
@Office/CI_Office_
ArchiveBoxes|44|45|32
Book_Stack_Desk|25|11|18
Bookcase_Glazed_LOD0|100|155|46
Bookcase_Glazed_LOD1|100|155|44
Calendar_Wall|30|48|2
Chair_Swivel|59|75|59
CoatHooks|70|52|23
CorkBoard|90|60|4
DeskFan|31|37|24
DeskOrganiser|24|23|11
Desk_Pedestal|140|76|71
Desk_Writing|110|97|56
DocumentCart|63|87|42
DraftingStool|36|72|36
DraftingTable|120|103|79
FilingCabinet|46|132|63
Globe|30|47|27
Headphones_Stand|21|25|10
LadderShelf|62|181|43
Lamp_Banker|30|37|15
Lamp_Magnifier|21|57|46
Laptop_Closed|29|2|22
LetterTray|27|13|38
Map_Framed|80|60|3
Notebook_Open|31|2|26
Paper_Stack|34|7|24
PenCup|11|16|8
Printer|42|29|45
Telephone_Rotary|28|13|22
Typewriter|40|28|31
WasteBasket|38|36|29
@Shell/CI_Shell_
Ceiling_Beam_2m|200|36|200
Ceiling_Flat_2m|200|20|200
Corner_Inner|22|270|22
Corner_Outer|24|270|24
Door_Barn|200|231|23
Door_French|172|217|19
Door_Glazed|102|217|19
Door_Panel|102|217|19
Door_Plank|102|217|19
Door_Shop|102|217|19
Floor_Carpet_1m|100|5|100
Floor_Carpet_2m|200|5|200
Floor_Herringbone_1m|100|5|100
Floor_Herringbone_2m|200|5|200
Floor_HexTile_1m|100|5|100
Floor_HexTile_2m|200|5|200
Floor_Planks_1m|100|5|100
Floor_Planks_2m|200|5|200
Floor_SquareTile_1m|100|5|100
Floor_SquareTile_2m|200|5|200
Floor_Terrazzo_1m|100|5|100
Floor_Terrazzo_2m|200|5|200
HalfWall_1m|100|100|21
HalfWall_2m|200|100|21
Threshold|90|2|19
Trim_Crown_1m|100|10|9
Trim_Crown_2m|200|10|9
Trim_Dado_1m|100|7|2
Trim_Dado_2m|200|7|2
Wall_0p5m|50|270|16
Wall_1m|100|270|16
Wall_2m|200|270|16
Wall_Arch_1p5m|150|270|16
Wall_Dado_1m|100|270|17
Wall_Dado_2m|200|270|17
Wall_DoorDouble_2m|200|270|16
Wall_Door_1m|100|270|16
Wall_EndCap|9|270|16
Wall_Window_1m|100|270|16
Wall_Window_2m|200|270|16
Window_Casement|112|126|23
Window_Frosted|72|66|20
Window_RoundTop|112|126|23
Window_Sash|112|126|23
Window_Shop_2m|200|270|21
`);
export const HH = P(`
@Bathroom/
Bath|127|70|70
Shower|63|163|63
Sink|40|68|26
Toilet Roll Holder|16|12|12
Toilet Rolls|19|18|9
Toilet|53|93|73
Towel Holder|89|47|15
@Beds/
Bed Double|155|64|200
Bed Single|89|64|200
Bunk Bed|93|154|200
Triple Bunk Bed|93|256|200
@Carpets/
Carpet A|211|5|115
Carpet B|211|5|88
Carpet C|88|5|46
@Chairs/
Chair A|37|88|46
Chair B|37|95|39
Chair C|33|56|33
Chair D|38|30|38
Chair E|77|102|60
@Doors/
Door A|83|185|28
Door B|81|184|26
Door C|82|188|26
@Drawers/
Drawer A|139|68|54
Drawer B|46|64|47
@Electronics/
Console A|26|55|26
Console B|49|17|40
Console C|29|57|56
Console D|39|7|43
Keyboard|71|6|28
Laptop|50|36|42
Monitor|82|71|18
Pc|31|68|60
Phone|14|3|28
TV A|79|79|72
TV B|169|107|28
Tablet|30|3|42
@Kitchen/
Blender|27|45|26
Cupboard A|45|79|58
Cupboard B|84|79|58
Cupboard C|85|81|59
Cupboard D|46|81|59
Cupboard E|85|81|59
Cupboard F|159|81|59
Cupboard Sink|85|91|59
Dishwasher|55|79|62
Fridge A|79|170|55
Fridge B|72|181|52
Kettle|37|49|27
Kitchen Roll|19|36|19
Knife Block|15|32|33
Microwave|68|35|38
Oven|65|81|61
Toaster|42|30|22
Washing Machine|55|79|68
@Lights/
Ceiling Light|55|76|55
Lamp A|66|151|66
Lamp B|66|151|66
Lamp C|29|46|29
Wall Light|34|18|18
@Miscellaneous/
Alarm Clock|11|6|7
Bin|36|52|36
Books A|46|27|16
Books B|41|27|16
Bowl|22|8|22
Broom|29|96|15
Ceiling Fan|183|29|183
Clock|32|32|4
Curtains|133|152|13
Fan|40|53|28
Glass|8|16|8
Globe|30|38|25
Hoover|23|8|23
Ladder|26|129|5
Light Switch|7|7|2
Mirror A|60|128|7
Mirror B|47|74|7
Mug|12|10|9
Pan|34|4|20
Plant A|47|107|50
Plant B|16|22|16
Plate|22|3|22
Pot|32|11|18
Radiator A|161|64|17
Radiator B|88|64|17
Safe A|36|17|20
Safe B|30|43|31
Socket|14|7|2
Speaker|14|26|14
Vase|14|20|14
Vent|24|11|2
@Shelves/
Shelf A|59|194|43
Shelf B|111|194|44
Shelf C|59|194|34
Shelf D|111|194|34
Shelf E|111|143|34
Wall Shelf A|143|32|36
Wall Shelf B|59|32|36
@Sofas/
Sofa A|187|79|79
Sofa B|111|78|79
Sofa C|100|49|73
Sofa D|231|66|74
@Tables/
Desk|171|77|80
Rounded Table A|164|64|103
Rounded Table B|103|64|103
Rounded Table C|103|74|103
Table A|149|72|64
Table B|59|33|64
Table C|121|33|64
Table D|230|48|76
@Windows/
Window A|60|122|8
Window B|101|132|8
Window C|80|80|6
`);
export const IND = P(`
@Modules/
AIK_MOD_Catwalk_Corner|100|15|100
AIK_MOD_Ceiling_Panel_4m|400|3|400
AIK_MOD_Column_Concrete_8m|100|800|46
AIK_MOD_Lift_Gate|120|210|7
AIK_MOD_Pipe_DN100_FlangePair|10|22|22
AIK_MOD_Wall_Brick_Shutter_4m|400|400|30
@Props/
AIK_LG_DrillPress|50|173|86
AIK_LG_Duct_Fallen|153|85|66
AIK_LG_IBC|121|116|101
AIK_LG_Transformer|125|150|68
AIK_MD_Anvil|68|82|53
AIK_MD_Bench_Locker|161|50|34
AIK_MD_Drum_200L|57|88|57
AIK_MD_Tarp_Heap|112|33|87
AIK_MD_Tyre_Truck|84|25|84
AIK_SM_Broom|30|150|5
AIK_SM_CableSpool_Small|26|30|30
AIK_SM_GlassShards|65|1|54
AIK_SM_Lamp_EnamelPendant_Drop1m|43|131|43
AIK_SM_Mug_Enamel|12|10|9
`);
export const TER = P(`
@Beach_Prop_
Coconut_1|35|35|35
Docks_Corner|135|125|135
Docks_Corner_Supports|102|100|102
Docks_Steps|100|110|110
Docks_Straight|100|25|130
Docks_Straight_Supports|22|125|72
Shell_1|11|3|12
Shell_2|14|3|14
Starfish_1|19|2|19
Starfish_2|23|2|24
Treasure_Chest|97|73|75
Tree_Palm_1|304|326|286
Tree_Palm_2|269|412|318
Tree_Palm_3|342|335|331
@Beach_Terrain_
Sand_Corner_Inner_2x2|300|50|300
Sand_Corner_Inner_4x4|600|50|600
Sand_Corner_Outer_2x2|300|50|300
Sand_Corner_Outer_4x4|600|50|600
Sand_Floor|100|0|100
Sand_Floor_Raised|100|0|100
Sand_Side_Gentle|100|50|600
Sand_Side_Overlap_Side|300|100|300
Sand_Side_Sharp|100|50|300
Sand_Side_Shift_Gentle|300|50|750
Sand_Side_Shift_Sharp|300|50|450
Sand_Transition_Gentle_Sharp_Centered|300|50|600
Sand_Transition_Gentle_Sharp_Flush_Base|300|50|600
Sand_Transition_Gentle_Sharp_Flush_Crest|300|50|600
@Cave_Cliff_
Terrain_Entrance_Flat_Base|75|100|100
Terrain_Entrance_Round_Base|150|100|100
Terrain_Entrance_Round_Top|125|200|100
Terrain_Entrance_Round_Top_Center|125|100|100
@Cave_Prop_
Entrance_1|242|215|39
Hanging_Cables_1|10|17|194
Hanging_Cables_2|10|12|193
Hanging_Cables_3|10|18|194
Hanging_Lamp_1|29|78|33
Minecart_1|70|86|123
Pick_Large|45|73|56
Pick_Small|34|6|45
Railway_Bumpstop|100|84|102
Railway_Curve_Large|250|15|250
Railway_Curve_Small|148|15|148
Railway_Hill_Gentle|100|113|400
Railway_Hill_Sharp|100|111|200
Railway_Intersection|200|15|200
Railway_Straight_1|100|15|100
Railway_Straight_2|100|15|100
Railway_Straight_3|100|15|100
Railway_Straight_4|100|15|100
Railway_Switch|200|15|200
Stalagmite_Connected_Base|150|100|150
Stalagmite_Connected_Mid|30|100|30
Stalagmite_Connected_Top|150|100|150
Stalagmite_Normal|100|100|100
Stalagmite_Tiny|150|60|150
Support_Ceiling_Beam_1|100|40|40
Support_Ceiling_Beam_2|100|40|40
Support_Ceiling_Beam_3|100|40|40
Support_Ceiling_Beam_4|100|40|40
Support_Ceiling_Boards_1|81|10|201
Support_Ceiling_Boards_2|83|10|202
Support_Ceiling_Boards_3|83|10|202
Support_Ceiling_Boards_4|82|10|202
Support_Corner_Brace_1|60|52|20
Support_Corner_Brace_2|60|52|20
Support_Wall_Boards_1|10|81|201
Support_Wall_Boards_2|10|83|202
Support_Wall_Boards_3|10|83|202
Support_Wall_Boards_4|10|82|202
Support_Wall_Pillar_1|25|100|25
Support_Wall_Pillar_2|25|100|25
Support_Wall_Pillar_3|25|100|25
Support_Wall_Pillar_4|25|100|25
@Cave_Terrain_
Corner_Inner_1x1_Base|100|100|100
Corner_Inner_1x1_Mid|100|100|100
Corner_Inner_1x1_Top|100|100|100
Corner_Inner_2x2_Base|200|100|200
Corner_Inner_2x2_Mid|200|100|200
Corner_Inner_2x2_Top|200|100|200
Corner_Inner_3x3_Base|300|100|300
Corner_Inner_3x3_Mid|300|100|300
Corner_Inner_3x3_Top|300|100|300
Corner_Outer_1x1_Base|100|100|100
Corner_Outer_1x1_Top|100|100|100
Corner_Outer_2x2_Base|200|100|200
Corner_Outer_2x2_Mid|100|100|100
Corner_Outer_2x2_Top|200|100|200
Corner_Outer_3x3_Mid|200|100|200
Corner_Outer_3x3_Top|250|50|250
Flat_Round_Inner|200|100|100
Flat_Round_Mid|200|100|100
Flat_Round_Outer|200|100|100
Floor_Normal|100|0|100
Floor_Raised|100|0|100
Hill_Corner_Inner_2x2|200|50|200
Hill_Corner_Inner_4x4|400|50|400
Hill_Corner_Outer_2x2|200|50|200
Hill_Corner_Outer_4x4|400|50|400
Hill_Side_Gentle|100|50|400
Hill_Transition_Gentle_Sharp_Flush_Crest|200|50|400
Side_Base|100|100|100
Side_Incline_Base|100|150|200
Side_Incline_Top|100|150|200
Side_Mid|0|100|100
Side_Top|100|100|100
@Cliff_Prop_
Bridge_Rope_End|200|202|334
Bridge_Rope_Middle|125|78|102
Bridge_Rope_Middle_Support|130|82|11
Rock_1|100|120|72
Rock_2|108|210|67
@Cliff_Terrain_
Corner_Inner_1x1_Base|100|100|100
Corner_Inner_1x1_Mid|100|100|100
Corner_Inner_1x1_Top|100|120|100
Corner_Inner_2x2_Base|200|100|200
Corner_Inner_2x2_Mid|200|100|200
Corner_Inner_2x2_Top|200|120|200
Corner_Inner_3x3_Base|300|100|300
Corner_Inner_3x3_Mid|300|100|300
Corner_Inner_3x3_Top|300|120|300
Corner_Outer_1x1_Base|50|100|50
Corner_Outer_1x1_Top|50|120|50
Corner_Outer_2x2_Base|162|100|162
Corner_Outer_2x2_Mid|116|100|116
Corner_Outer_2x2_Top|162|120|162
Corner_Outer_3x3_Base|266|100|266
Corner_Outer_3x3_Mid|217|100|218
Corner_Outer_3x3_Top|266|120|266
Hill_Base_Top_Joined_Gentle|75|120|400
Hill_Base_Top_Joined_Sharp|75|120|200
Hill_Gentle_Base|75|200|400
Hill_Gentle_Top|75|220|400
Hill_Sharp_Base|75|200|200
Hill_Sharp_Top|75|220|200
Path_Steps_Center|100|100|200
Path_Steps_Center_Top|100|110|200
Path_Steps_Edge|100|100|200
Path_Steps_Grass_Edge|100|130|200
Path_Steps_Grass_Edge_Top|100|130|200
Side_Base|75|100|100
Side_Falloff_Center|69|100|100
Side_Falloff_Edge|69|120|100
Side_Mid|25|100|100
Side_Top|75|120|100
Waterfall_Base_Flat|160|100|200
Waterfall_Base_Hill|160|200|200
Waterfall_Mid|110|100|200
Waterfall_Top|160|220|200
Waterfall_Water_Mid|100|100|0
Waterfall_Water_Mid_Edge|50|100|30
Waterfall_Water_Top|100|70|135
Waterfall_Water_Top_Edge|100|70|135
@Escarpment_Terrain_
Corner_Inner_1x1_Base|100|100|100
Corner_Inner_1x1_Mid|100|100|100
Corner_Inner_1x1_Top|100|120|100
Corner_Inner_2x2_Base|200|100|200
Corner_Inner_2x2_Mid|200|100|200
Corner_Inner_2x2_Top|200|120|200
Corner_Inner_3x3_Base|300|100|300
Corner_Inner_3x3_Mid|300|100|300
Corner_Inner_3x3_Top|300|120|300
Corner_Outer_1x1_Base|50|50|50
Corner_Outer_1x1_Top|39|90|39
Corner_Outer_2x2_Base|150|100|150
Corner_Outer_2x2_Mid|100|100|100
Corner_Outer_2x2_Top|139|120|139
Corner_Outer_3x3_Base|250|100|250
Corner_Outer_3x3_Mid|200|100|200
Corner_Outer_3x3_Top|239|120|239
Hill_Base|100|150|200
Hill_Crest_Top|100|120|200
Hill_Top|39|220|200
Side_Base|50|100|100
Side_Falloff_Center|18|100|100
Side_Falloff_Edge|39|120|100
Side_Mid|0|100|100
Side_Top|39|120|100
@Hilly_Prop_
Branch_1|181|14|81
Branch_2|189|30|82
Branch_3|192|29|20
Bridge_Log_End|100|44|94
Bridge_Log_End_Edge|90|110|110
Bridge_Log_Middle|100|25|94
Bridge_Log_Middle_Edge|85|80|100
Bridge_Log_Post_Support|20|100|20
Bridge_Log_Post_Top|20|57|20
Bush_1|100|80|87
Bush_2|94|75|94
Bush_3|100|80|104
Bush_4|100|80|104
Camp_Campfire|143|18|140
Camp_Lean_To|138|144|164
Camp_Sitting_Log|115|66|82
Camp_Wood_Pile|89|47|69
Cattail_1|8|70|8
Cattail_2|7|96|7
Fence_Boards_1|100|44|5
Fence_Boards_2|100|45|5
Fence_Boards_3|100|46|5
Fence_Boards_4|100|46|5
Fence_Curve_1x1|115|75|115
Fence_Curve_2x2|215|75|215
Fence_Curve_3x3|315|75|315
Fence_Gate_1|112|90|25
Fence_Gate_2|112|90|25
Fence_Hill_Gentle|414|160|15
Fence_Hill_Sharp|215|175|15
Fence_Post_1|19|76|15
Fence_Post_2|19|76|15
Fence_Post_3|16|75|15
Fence_Post_4|20|76|15
Flower_Daisy|32|53|36
Flower_Lily_Blue|32|55|36
Flower_Lily_Pink|33|58|32
Flower_Rose|22|49|23
Flower_Sunflower|42|78|27
Flower_Tulip|34|52|34
Grass_Clump_1|49|30|38
Grass_Clump_2|58|46|63
Grass_Clump_3|63|67|61
Grass_Clump_4|59|51|57
Hollow_Trunk|92|71|100
Mushroom_1|25|28|22
Mushroom_2|50|27|43
Rock_1|75|30|80
Rock_2|100|55|100
Rock_3|200|75|100
Rock_4|150|120|150
Ruins_Pillar_1|70|119|70
Ruins_Pillar_2|70|150|70
Ruins_Pillar_3|70|185|70
Ruins_Pillar_4|85|104|188
Ruins_Pillar_5|144|70|282
Stepping_Stones_1|40|24|38
Stepping_Stones_2|42|24|42
Stepping_Stones_3|40|24|40
Stepping_Stones_4|46|24|42
Stepping_Stones_5|39|24|36
Stepping_Stones_6|48|24|36
Stepping_Stones_7|42|24|42
Stepping_Stones_8|54|24|34
Stump|43|60|50
Tree_Cedar_1|87|230|100
Tree_Cedar_2|87|230|100
Tree_Oak_1|130|285|150
Tree_Oak_2|220|468|254
Tree_Oak_3|214|470|237
Tree_Oak_4|336|500|289
Tree_Pine_1|238|358|216
Tree_Pine_2|260|398|225
Tree_Pine_3|249|334|216
@Hilly_Terrain_
Grass_Floor|100|0|100
Hill_Corner_Inner_2x2|200|100|200
Hill_Corner_Inner_3x3|300|100|300
Hill_Corner_Inner_4x4|400|100|400
Hill_Corner_Outer_2x2|200|100|200
Hill_Corner_Outer_3x3|300|100|300
Hill_Corner_Outer_4x4|400|100|400
Hill_Side_Gentle|100|100|400
Hill_Side_Overlap_Side|200|200|200
Hill_Side_Sharp|100|100|200
Hill_Side_Shift_Gentle|200|100|500
Hill_Side_Shift_Sharp|200|100|300
Hill_Transition_Gentle_Sharp_Centered|200|100|400
Hill_Transition_Gentle_Sharp_Flush_Base|200|100|400
Hill_Transition_Gentle_Sharp_Flush_Crest|200|100|400
Path_Center|100|0|100
Path_Corner_Inner_1x1|50|20|50
Path_Corner_Inner_2x2|150|20|150
Path_Corner_Inner_3x3|250|20|250
Path_Corner_Outer_1x1|100|20|100
Path_Corner_Outer_2x2|200|20|200
Path_Corner_Outer_3x3|300|20|300
Path_Corner_Outer_4x4|400|20|400
Path_Corner_Y_2x2|60|20|50
Path_Corner_Y_3x3|100|20|150
Path_Esse_2x3|150|20|300
Path_Hill_Gentle_Plain_Center|100|100|400
Path_Hill_Gentle_Plain_Side|100|120|400
Path_Hill_Sharp_Plain_Center|100|100|200
Path_Hill_Sharp_Plain_Side|100|120|200
Path_Hill_Sharp_Steps_Center|100|102|200
Path_Hill_Sharp_Steps_Side|100|120|200
Path_Side|50|20|100
Water_Curve|200|0|200
Water_Flat|100|0|100
Water_Slope|200|100|200
@
Mountain_1|500|685|500
Mountain_2|500|683|500
Mountain_3|500|620|500
Mountain_4|500|587|500
@Shared_Prop_
Boulder_1|88|75|88
Boulder_2|98|100|96
Boulder_3|96|178|98
Boulder_4|94|96|96
Boulder_5|100|327|100
Boulder_6|122|81|100
@Shared_Terrain_
Dirt_Gathered_Corner|150|5|150
Dirt_Gathered_Straight|100|5|100
`);
export const MED = P(`
@
House_01_full|656|559|520
House_02_full|517|459|514
House_03_full|541|459|541
House_04_full|320|459|756
House_09_full|941|509|541
House_10_full|920|759|556
House_12_full|531|759|538
House_13_full|941|859|541
House_16_full|1317|859|714
House_17_full|638|1059|838
House_18_Full|1029|865|1032
House_19_full|1231|865|749
house_05_full|439|460|556
house_06_full|541|465|449
house_07_full|582|560|641
house_08_full|382|759|582
house_11_full|535|465|528
house_14_full|1182|912|720
house_15_full|322|459|457
house_20_full|928|665|928
`);
