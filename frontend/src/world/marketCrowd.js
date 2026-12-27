// Pure JS ambient shoppers & bilingual VI/EN micro-conversations for Riverside Market.
// Zero DOM/Phaser dependencies so node --test can exercise it directly.

export const BOUNDS = { minX: 74, maxX: 416, minY: 158, maxY: 228 };
const WEATHER_SET = new Set(['sunny', 'blossom', 'rain', 'mist']);

// Static props/NPCs that crowd shoppers must keep a comfortable standoff from.
export const OBSTACLES = [
  { x: 240, y: 148, r: 24 }, // Fruit Stall
  { x: 340, y: 158, r: 24 }, // Sori
  { x: 434, y: 154, r: 22 }, // Relocated hidden spot (sec_river)
];

const SORI = { id: 'Sori', nameVi: 'Sori', nameEn: 'Sori', x: 340, y: 158 };

export const LINE_MS = 3800;
const TURN_BEAT_MS = 350;
const FADE_IN_MS = 280;
const FADE_OUT_MS = 360;
export const SOLO_MS = 3400;

export const PAIR_HISTORY_SIZE = 12;
export const SOLO_HISTORY_SIZE = 8;

const SHOPPER_DEFS = [
  {
    id: 'Linh',
    role: 'Linh',
    nameVi: 'Linh',
    nameEn: 'Linh',
    color: '#d97288',
    speed: 0.026,
    home: { x: 222, y: 206, dir: 'right' },
  },
  {
    id: 'Tung',
    role: 'Tung',
    nameVi: 'Tùng',
    nameEn: 'Tung',
    color: '#3f8f63',
    speed: 0.023,
    home: { x: 258, y: 206, dir: 'left' },
  },
  {
    id: 'Nam',
    role: 'Nam',
    nameVi: 'Bà Năm',
    nameEn: 'Aunt Nam',
    color: '#8e6ca8',
    speed: 0.02,
    home: { x: 108, y: 186, dir: 'up' },
  },
  {
    id: 'Khoi',
    role: 'Khoi',
    nameVi: 'Khôi',
    nameEn: 'Khoi',
    color: '#cc8a3c',
    speed: 0.029,
    home: { x: 374, y: 188, dir: 'up' },
  },
  {
    id: 'Mai',
    role: 'Mai',
    nameVi: 'Mai',
    nameEn: 'Mai',
    color: '#3a8ea6',
    speed: 0.031,
    home: { x: 294, y: 218, dir: 'down' },
  },
];

// Safe meetup spots shifted south so speech bubbles never overlap "Fruit stall" (240, 148) or "Sori" (340, 158).
export const MEETUPS = [
  {
    id: 'compass',
    a: { x: 222, y: 206, dir: 'right' },
    b: { x: 258, y: 206, dir: 'left' },
  },
  {
    id: 'westStall',
    a: { x: 104, y: 186, dir: 'right' },
    b: { x: 134, y: 186, dir: 'left' },
  },
  {
    id: 'eastStall',
    a: { x: 358, y: 188, dir: 'right' },
    b: { x: 388, y: 188, dir: 'left' },
  },
];

// Browsing waypoints strictly inside x: 74..416, y: 158..228 and clear of stalls, Sori, pier, and sec_river (434, 154).
export const WAYPOINTS = [
  { x: 96, y: 184, dir: 'up', kind: 'stall' },
  { x: 122, y: 186, dir: 'up', kind: 'stall' },
  { x: 148, y: 196, dir: 'right', kind: 'plaza' },
  { x: 184, y: 188, dir: 'up', kind: 'stall' },
  { x: 214, y: 204, dir: 'right', kind: 'compass' },
  { x: 240, y: 208, dir: 'up', kind: 'compass' },
  { x: 266, y: 204, dir: 'left', kind: 'compass' },
  { x: 298, y: 196, dir: 'left', kind: 'plaza' },
  { x: 368, y: 188, dir: 'up', kind: 'stall' },
  { x: 394, y: 190, dir: 'up', kind: 'stall' },
  { x: 408, y: 206, dir: 'down', kind: 'river' },
  { x: 348, y: 222, dir: 'down', kind: 'river' },
  { x: 282, y: 222, dir: 'down', kind: 'river' },
  { x: 210, y: 222, dir: 'down', kind: 'river' },
  { x: 138, y: 218, dir: 'down', kind: 'river' },
  { x: 88, y: 210, dir: 'down', kind: 'river' },
];

// 42 paired bilingual VI/EN micro-conversations (2–4 lines each):
// - 26 village, market, river, Guild Raid Dungeon, Ancient Root Sanctum, & relic rumor pairs
// - 16 dedicated weather pairs (4 each for 'sunny', 'blossom', 'rain', 'mist')
export const PAIR_DIALOGUES = [
  // Fruit tasting / bargaining / fresh harvest (5)
  {
    id: 'fruit-mango',
    topic: 'fruit',
    weather: null,
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Xoài hôm nay ngọt quá!', en: 'These mangoes are so sweet!' },
      { who: 1, vi: 'Hái từ sớm đó, thơm lừng.', en: 'Picked at dawn—smell that!' },
      { who: 0, vi: 'Lấy mình thêm hai trái nhé.', en: 'Save me two more, please.' },
    ],
  },
  {
    id: 'fruit-bargain',
    topic: 'fruit',
    weather: null,
    speakers: ['Nam', 'Khoi'],
    lines: [
      { who: 0, vi: 'Bưởi này có bớt chút không con?', en: 'Any discount on this pomelo?' },
      { who: 1, vi: 'Bà lấy cả rổ con bớt liền!', en: 'Take the basket and it’s yours!' },
      { who: 0, vi: 'Khéo miệng thế, gói bà hai trái.', en: 'Smooth talker—wrap two for me.' },
    ],
  },
  {
    id: 'fruit-plum',
    topic: 'fruit',
    weather: null,
    speakers: ['Mai', 'Linh'],
    lines: [
      { who: 0, vi: 'Thử mận chín mọng đi Linh.', en: 'Try one of these ripe plums.' },
      { who: 1, vi: 'Giòn rụm luôn, hợp làm mứt!', en: 'So crisp—perfect for jam!' },
    ],
  },
  {
    id: 'fruit-lychee',
    topic: 'fruit',
    weather: null,
    speakers: ['Khoi', 'Tung'],
    lines: [
      { who: 0, vi: 'Chùm vải đỏ mới về nóng hổi!', en: 'Fresh red lychees just arrived!' },
      { who: 1, vi: 'Vỏ mỏng cùi dày, nhìn là mê.', en: 'Thin peel, plump flesh—tempting!' },
      { who: 0, vi: 'Chia nửa mang về bến ăn dần nhé.', en: 'Split a bunch for the river dock?' },
      { who: 1, vi: 'Chốt luôn, để mình lấy túi vải.', en: 'Deal, let me grab a cloth bag.' },
    ],
  },
  {
    id: 'fruit-orange',
    topic: 'fruit',
    weather: null,
    speakers: ['Nam', 'Mai'],
    lines: [
      { who: 0, vi: 'Cam sành này vắt nước ngọt lắm.', en: 'These oranges make sweet juice.' },
      { who: 1, vi: 'Sáng uống một ly tỉnh cả người.', en: 'One morning cup wakes me right up.' },
      { who: 0, vi: 'Bà chọn giùm cháu vài trái vàng.', en: 'I’ll pick the brightest ones for you.' },
    ],
  },

  // Sori's river boat & morning catch (4)
  {
    id: 'sori-boat',
    topic: 'river',
    weather: null,
    speakers: ['Tung', 'Khoi'],
    lines: [
      { who: 0, vi: 'Thuyền Sori về sớm ghê.', en: 'Sori’s boat came in early!' },
      { who: 1, vi: 'Nghe nói cá sông đầy khoang.', en: 'Heard the hold is full of fish.' },
    ],
  },
  {
    id: 'sori-oars',
    topic: 'river',
    weather: null,
    speakers: ['Mai', 'Nam'],
    lines: [
      { who: 0, vi: 'Nước sông sáng nay trong vắt.', en: 'The river looks crystal clear today.' },
      { who: 1, vi: 'Sori chèo khẽ nên sen còn nở.', en: 'Sori rows gently past the lotuses.' },
      { who: 0, vi: 'Mình ra mua ít tôm tươi thôi.', en: 'Let’s go pick up fresh shrimp.' },
    ],
  },
  {
    id: 'sori-song',
    topic: 'river',
    weather: null,
    speakers: ['Linh', 'Mai'],
    lines: [
      { who: 0, vi: 'Sori hay ngân nga khi neo đò.', en: 'Sori always hums while mooring.' },
      { who: 1, vi: 'Điệu hát nghe êm như tiếng sóng.', en: 'Her tune drifts soft like ripples.' },
      { who: 0, vi: 'Có hôm cá còn nhảy quanh mũi thuyền!', en: 'Sometimes fish leap near the bow!' },
    ],
  },
  {
    id: 'sori-crates',
    topic: 'river',
    weather: null,
    speakers: ['Khoi', 'Nam'],
    lines: [
      { who: 0, vi: 'Bến đông rồi, Sori mới dỡ sọt mới.', en: 'Pier’s busy—Sori unloaded new crates.' },
      { who: 1, vi: 'Chắc có cua đồng với sen tươi đấy.', en: 'Bet there’s river crab and fresh lotus.' },
    ],
  },

  // Hana's simmering soup & ginger tea (3)
  {
    id: 'hana-soup',
    topic: 'hana',
    weather: null,
    speakers: ['Nam', 'Linh'],
    lines: [
      { who: 0, vi: 'Ngửi thấy mùi súp bếp Hana chưa?', en: 'Smell Hana’s soup from here?' },
      { who: 1, vi: 'Thơm tới tận bờ sông luôn!', en: 'All the way down by the river!' },
    ],
  },
  {
    id: 'hana-tea',
    topic: 'hana',
    weather: null,
    speakers: ['Khoi', 'Mai'],
    lines: [
      { who: 0, vi: 'Chiều ghé làm ly trà gừng nhé.', en: 'Ginger tea at Hana’s later?' },
      { who: 1, vi: 'Uống ấm bụng, nghe chuyện làng!', en: 'Warm tea and village stories!' },
      { who: 0, vi: 'Hẹn ở bậc cầu gỗ nha.', en: 'Meet me by the wooden pier.' },
    ],
  },
  {
    id: 'hana-bread',
    topic: 'hana',
    weather: null,
    speakers: ['Tung', 'Linh'],
    lines: [
      { who: 0, vi: 'Hana mới thử mẻ bánh mật ong.', en: 'Hana baked a batch of honey rolls.' },
      { who: 1, vi: 'Mình chạy sang trước kẻo hết mất!', en: 'Let’s hurry over before they sell out!' },
      { who: 0, vi: 'Cho bà Năm một cái mang về luôn.', en: 'Grab one for Aunt Nam too!' },
    ],
  },

  // Lantern Village warmth & daily life (4)
  {
    id: 'village-lanterns',
    topic: 'village',
    weather: null,
    speakers: ['Linh', 'Mai'],
    lines: [
      { who: 0, vi: 'Đèn lồng hôm nay sáng ấm quá.', en: 'The lanterns glow extra warm today.' },
      { who: 1, vi: 'Mỗi tối nhìn qua sông thấy bình yên.', en: 'Seeing them over the river feels calm.' },
    ],
  },
  {
    id: 'village-greetings',
    topic: 'village',
    weather: null,
    speakers: ['Nam', 'Tung'],
    lines: [
      { who: 0, vi: 'Sáng nay Tùng dạo chợ sớm thế?', en: 'Up early for the market, Tung?' },
      { who: 1, vi: 'Chào bà Năm, con phụ dọn sạp ạ.', en: 'Morning Aunt Nam, helping set up!' },
    ],
  },
  {
    id: 'village-harvest',
    topic: 'village',
    weather: null,
    speakers: ['Khoi', 'Linh'],
    lines: [
      { who: 0, vi: 'Làng Đèn Lồng mùa này vui ghê.', en: 'Lantern Village is lively this season.' },
      { who: 1, vi: 'Ai cũng ghé chào nhau vài câu.', en: 'Everyone stops for a friendly chat.' },
      { who: 0, vi: 'Mình thích cái nhịp thong thả này.', en: 'I love this gentle pace of life.' },
    ],
  },
  {
    id: 'village-forge-library',
    topic: 'village',
    weather: null,
    speakers: ['Tung', 'Nam'],
    lines: [
      { who: 0, vi: 'Lò rèn của Bram đỏ lửa cả sáng.', en: 'Bram’s forge has been glowing all day.' },
      { who: 1, vi: 'Thư viện cũng đèn sáng từ tinh mơ.', en: 'The library’s lamps stayed on at dawn.' },
      { who: 0, vi: 'Làng mình tuy nhỏ mà ai cũng siêng.', en: 'Small village, yet everyone works hard.' },
    ],
  },

  // Lore hints: Guild Raid Dungeon (outdoor stone gate, War Table, Weekly Boss) (4)
  {
    id: 'lore-guild-stairwell',
    topic: 'lore-dungeon',
    weather: null,
    speakers: ['Tung', 'Khoi'],
    lines: [
      { who: 0, vi: 'Cậu thấy cổng đá Hầm Ngục cạnh Hội quán chưa?', en: 'Seen the stone Raid Dungeon gate beside Guild Hall?' },
      { who: 1, vi: 'Thấy rồi! Nằm giữa Hội quán với Cổng Bắc, đuốc lập lòe.', en: 'Yeah! Between Guild Hall and the North Gate, torches flickering.' },
      { who: 0, vi: 'Gió dưới đó mát lạnh, nghe như đá vọng.', en: 'Cold air drifts up—like echoing stone.' },
    ],
  },
  {
    id: 'lore-war-table',
    topic: 'lore-dungeon',
    weather: null,
    speakers: ['Linh', 'Khoi'],
    lines: [
      { who: 0, vi: 'Bàn Chiến Lược bên Hội quán đầy bản đồ.', en: 'The Guild’s War Table is packed with maps.' },
      { who: 1, vi: 'Mấy tờ giấy da ghi chi chít dấu đỏ luôn.', en: 'Pinned parchment covered in red marks!' },
      { who: 0, vi: 'Họ đang lên kế hoạch canh giữ tầng hầm đó.', en: 'They’re planning watches for the vault below.' },
    ],
  },
  {
    id: 'lore-weekly-boss',
    topic: 'lore-dungeon',
    weather: null,
    speakers: ['Nam', 'Tung'],
    lines: [
      { who: 0, vi: 'Mỗi tuần dưới bệ đá lại rền một lần.', en: 'Once a week the dais below starts humming.' },
      { who: 1, vi: 'Bà nói con Thủ Lĩnh Tuần trong Hầm Đột Kích à?', en: 'You mean the Weekly Boss in the Raid Dungeon?' },
      { who: 0, vi: 'Ừ, nhớ rèn giáp chắc trước khi xuống nhé.', en: 'Aye—check your gear before descending.' },
      { who: 1, vi: 'Cháu nghe anh Kael dặn tụ tập ở Bàn Chiến Lược.', en: 'Kael told folks to gather at the War Table.' },
    ],
  },
  {
    id: 'lore-dungeon-runes',
    topic: 'lore-dungeon',
    weather: null,
    speakers: ['Mai', 'Khoi'],
    lines: [
      { who: 0, vi: 'Khôi có nghe tiếng rền từ cổng đá giữa Hội quán và Cổng Bắc không?', en: 'Hear faint rumbles from the stone gate between Guild Hall and the North Gate?' },
      { who: 1, vi: 'Chắc vòng cổ ngữ dưới Hầm Đột Kích sáng lại.', en: 'Must be the Raid Dungeon runes waking up.' },
      { who: 0, vi: 'Cầu mong ánh đèn làng giữ vững phong ấn.', en: 'May the lanterns hold the seal steady.' },
    ],
  },

  // Lore hints: Ancient Root Sanctum (western cherry tree hollow) (3)
  {
    id: 'lore-sanctum-tree',
    topic: 'lore-sanctum',
    weather: null,
    speakers: ['Nam', 'Mai'],
    lines: [
      { who: 0, vi: 'Dưới gốc anh đào phía tây có hốc rễ cổ.', en: 'There’s an old root hollow by the western cherry.' },
      { who: 1, vi: 'Hôm nào hoa rụng cháu thấy ánh xanh lam!', en: 'When petals fall, I swear it glints turquoise!' },
      { who: 0, vi: 'Người xưa gọi nơi đó là Thánh Điện Rễ Cổ.', en: 'Elders called it the Ancient Root Sanctum.' },
    ],
  },
  {
    id: 'lore-sanctum-spring',
    topic: 'lore-sanctum',
    weather: null,
    speakers: ['Linh', 'Mai'],
    lines: [
      { who: 0, vi: 'Mình mơ thấy suối xanh dưới rễ cây làng.', en: 'I dreamed of a glowing spring beneath the roots.' },
      { who: 1, vi: 'Ở phía tây làng, ngay dưới tán anh đào đó.', en: 'West side of Lantern Village, under the cherry!' },
      { who: 0, vi: 'Nghe bảo có bia đá khắc chuyện xưa lắm.', en: 'They say carved tablets keep old stories there.' },
    ],
  },
  {
    id: 'lore-sanctum-echo',
    topic: 'lore-sanctum',
    weather: null,
    speakers: ['Tung', 'Nam'],
    lines: [
      { who: 0, vi: 'Chiều qua cháu nghe tiếng nước rơi dưới rễ cây.', en: 'I heard trickling water under the west tree.' },
      { who: 1, vi: 'Đứng sát gốc anh đào lắng nghe mới thấy.', en: 'You only hear it right by the cherry roots.' },
      { who: 0, vi: 'Chẳng lẽ có lối xuống dưới lòng làng mình?', en: 'Could there be a path deep under the village?' },
      { who: 1, vi: 'Cứ để ý khe sáng giữa rễ, con nhé.', en: 'Watch for a soft glint between the roots.' },
    ],
  },

  // Subtle rumors: hidden relics & weapons (no coordinates!) (3)
  {
    id: 'lore-relic-sanctum',
    topic: 'lore-relic',
    weather: null,
    speakers: ['Khoi', 'Nam'],
    lines: [
      { who: 0, vi: 'Bà nghe truyền thuyết Tứ Đại Thần Khí từ Kỷ Nguyên Không Ngủ chưa?', en: 'Heard the tavern tale of the Four Ancient Relics from the Sleepless Era?' },
      { who: 1, vi: 'Nghe rồi! Đồn Kiếm Mạch Nguồn còn ngủ dưới rễ cổ phủ rêu.', en: 'Aye! Folk swear Heartwood Edge still sleeps in moss-lit roots.' },
      { who: 0, vi: 'Không biết ai đủ kiên nhẫn đánh thức báu vật ấy nhỉ.', en: 'Wonder whose steady hands will wake that relic.' },
    ],
  },
  {
    id: 'lore-relic-river',
    topic: 'lore-relic',
    weather: null,
    speakers: ['Mai', 'Tung'],
    lines: [
      { who: 0, vi: 'Mé lau bến đông đồn giấu Cung Bến Sương của người lái đò xưa.', en: 'Legends say Dewdrop Bow rests in the eastern reeds from the ferryman’s tale.' },
      { who: 1, vi: 'Còn Trượng Tĩnh Tâm thì ngủ sau vách kính thư viện từ Kỷ Nguyên Không Ngủ.', en: 'And Stillmind Staff sleeps behind the library glass since the Sleepless Era.' },
      { who: 0, vi: 'Tứ Đại Thần Khí nghe huyền bí như truyện cổ quanh bếp lửa!', en: 'The Four Ancient Relics sound straight out of fireside myths!' },
    ],
  },
  {
    id: 'lore-relic-weapon',
    topic: 'lore-relic',
    weather: null,
    speakers: ['Tung', 'Linh'],
    lines: [
      { who: 0, vi: 'Nghe Bram kể Đại Đao Bình Minh rèn từ bảy bếp lửa cổ cơ đấy.', en: 'Bram told a legend that Dawnbreaker came from seven ancient hearths.' },
      { who: 1, vi: 'Tứ Đại Thần Khí đều còn chờ sâu sau cổng đá Hầm Ngục hay góc rễ làng à?', en: 'Do the Four Ancient Relics still wait past the Raid Dungeon gate and old roots?' },
      { who: 0, vi: 'Ai tinh mắt giữ lửa đều tay mới biết chân tướng thôi.', en: 'Only a steady-hearted keeper will ever learn the truth.' },
    ],
  },

  // Weather-reactive: sunny (4)
  {
    id: 'weather-sunny-1',
    topic: 'weather',
    weather: 'sunny',
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Nắng nhẹ gió mát, đi chợ thích ghê!', en: 'Gentle sun and cool breeze today!' },
      { who: 1, vi: 'Trời đẹp thế này trái cây càng tươi.', en: 'Bright weather keeps the fruit fresh.' },
    ],
  },
  {
    id: 'weather-sunny-2',
    topic: 'weather',
    weather: 'sunny',
    speakers: ['Nam', 'Mai'],
    lines: [
      { who: 0, vi: 'Phơi khăn lụa dưới nắng này mau khô.', en: 'Silks dry fast in this sunshine.' },
      { who: 1, vi: 'Mặt sông lấp lánh như rắc vàng.', en: 'The river sparkles like gold.' },
    ],
  },
  {
    id: 'weather-sunny-3',
    topic: 'weather',
    weather: 'sunny',
    speakers: ['Khoi', 'Nam'],
    lines: [
      { who: 0, vi: 'Nắng vàng ấm áp, sạp hàng đông nghẹt!', en: 'Warm golden sun brings a lively crowd!' },
      { who: 1, vi: 'Cất bớt nón lá ra che cho mát nhé con.', en: 'Keep a woven hat handy in the sun.' },
      { who: 0, vi: 'Con đặt cả bình trà đá sau quầy rồi ạ.', en: 'I tucked a pitcher of iced tea behind the stall.' },
    ],
  },
  {
    id: 'weather-sunny-4',
    topic: 'weather',
    weather: 'sunny',
    speakers: ['Mai', 'Tung'],
    lines: [
      { who: 0, vi: 'Nắng chiếu xuyên tán cây xuống nền đá.', en: 'Sunlight dances right across the stones.' },
      { who: 1, vi: 'Trời quang thế này nhìn xa tới tận đồi!', en: 'In this clear breeze you can see past the hills.' },
    ],
  },

  // Weather-reactive: blossom (4)
  {
    id: 'weather-blossom-1',
    topic: 'weather',
    weather: 'blossom',
    speakers: ['Mai', 'Linh'],
    lines: [
      { who: 0, vi: 'Gió hoa anh đào bay đầy mái sạp!', en: 'Blossom petals are drifting past!' },
      { who: 1, vi: 'Kìa, một cánh đậu lên giỏ mận.', en: 'Look, one landed on the plum basket.' },
      { who: 0, vi: 'Đẹp như hội xuân làng mình.', en: 'Feels just like our spring festival.' },
    ],
  },
  {
    id: 'weather-blossom-2',
    topic: 'weather',
    weather: 'blossom',
    speakers: ['Tung', 'Khoi'],
    lines: [
      { who: 0, vi: 'Hương hoa theo gió xuống tận bến.', en: 'Blossom scent drifts down to the pier.' },
      { who: 1, vi: 'Ngắm hoa rơi mà quên cả mặc cả!', en: 'So pretty I forgot to bargain!' },
    ],
  },
  {
    id: 'weather-blossom-3',
    topic: 'weather',
    weather: 'blossom',
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Cánh hoa hồng phủ kín cả mặt sông.', en: 'Pink blossom petals float down the river.' },
      { who: 1, vi: 'Cây anh đào phía tây làng chắc rợp hoa rồi.', en: 'The western cherry tree must be glowing.' },
      { who: 0, vi: 'Lát về mình ghé dưới gốc cây hóng gió.', en: 'Let’s wander under its branches later.' },
    ],
  },
  {
    id: 'weather-blossom-4',
    topic: 'weather',
    weather: 'blossom',
    speakers: ['Nam', 'Mai'],
    lines: [
      { who: 0, vi: 'Mùa hoa này ngọt cả không khí quanh chợ.', en: 'Spring scent makes the whole market sweet.' },
      { who: 1, vi: 'Cháu hứng được ba cánh hoa trên tay rồi!', en: 'I caught three drifting petals already!' },
    ],
  },

  // Weather-reactive: rain (4)
  {
    id: 'weather-rain-1',
    topic: 'weather',
    weather: 'rain',
    speakers: ['Nam', 'Khoi'],
    lines: [
      { who: 0, vi: 'Mưa rào rồi, che kỹ giỏ trái nhé!', en: 'Rain shower! Cover the fruit baskets.' },
      { who: 1, vi: 'May có mái hiên, đèn trông ấm hẳn.', en: 'Good thing the lanterns glow cozy!' },
    ],
  },
  {
    id: 'weather-rain-2',
    topic: 'weather',
    weather: 'rain',
    speakers: ['Linh', 'Mai'],
    lines: [
      { who: 0, vi: 'Mưa mát quá, nghe tí tách vui tai.', en: 'Such a soothing patter on the awning.' },
      { who: 1, vi: 'Lát tạnh ra quán Hana húp súp nóng!', en: 'Warm soup at Hana’s after the rain!' },
    ],
  },
  {
    id: 'weather-rain-3',
    topic: 'weather',
    weather: 'rain',
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Tùng kéo bạt thấp xuống chút đi!', en: 'Pull the awning down a bit, Tung!' },
      { who: 1, vi: 'Xong rồi—nhìn mưa gợn vòng trên sông kìa.', en: 'Done—watch the rain rings on the river.' },
      { who: 0, vi: 'Đèn lồng phản chiếu đẹp quá trời.', en: 'The lantern reflections look magical.' },
    ],
  },
  {
    id: 'weather-rain-4',
    topic: 'weather',
    weather: 'rain',
    speakers: ['Khoi', 'Mai'],
    lines: [
      { who: 0, vi: 'Mưa rào càng làm trái cây mát lạnh.', en: 'This rain shower keeps the fruit crisp.' },
      { who: 1, vi: 'Ngồi trú dưới mái nghe tiếng mưa thật êm.', en: 'Cozy listening to the patter under the roof.' },
    ],
  },

  // Weather-reactive: mist (4)
  {
    id: 'weather-mist-1',
    topic: 'weather',
    weather: 'mist',
    speakers: ['Tung', 'Nam'],
    lines: [
      { who: 0, vi: 'Sương mai bảng lảng trên mặt sông.', en: 'Morning mist hugs the water.' },
      { who: 1, vi: 'Đi chậm thôi con, đá hơi ẩm đấy.', en: 'Walk softly—the flagstones are dewy.' },
    ],
  },
  {
    id: 'weather-mist-2',
    topic: 'weather',
    weather: 'mist',
    speakers: ['Khoi', 'Linh'],
    lines: [
      { who: 0, vi: 'Sương nhẹ thế này đèn lồng huyền ảo.', en: 'Lanterns look dreamy in this mist.' },
      { who: 1, vi: 'Hợp một chén trà gừng nóng lắm!', en: 'Perfect weather for hot ginger tea!' },
    ],
  },
  {
    id: 'weather-mist-3',
    topic: 'weather',
    weather: 'mist',
    speakers: ['Linh', 'Tung'],
    lines: [
      { who: 0, vi: 'Sương phủ mờ cả bên kia bến sông.', en: 'Soft fog hides the far bank today.' },
      { who: 1, vi: 'Chỉ thấy bóng đèn lồng lập lòe trong sương.', en: 'Just dreamy lantern halos through the mist.' },
      { who: 0, vi: 'Hồi xưa sương dày vậy hay có điều kỳ diệu.', en: 'Old tales say wonders stir in mist like this.' },
    ],
  },
  {
    id: 'weather-mist-4',
    topic: 'weather',
    weather: 'mist',
    speakers: ['Mai', 'Nam'],
    lines: [
      { who: 0, vi: 'Cả khu chợ như trôi giữa mây sớm.', en: 'Feels like the market floats in soft mist.' },
      { who: 1, vi: 'Sương đọng trên lá sen long lanh như ngọc.', en: 'Dew glistens like pearls on the lotus pads.' },
    ],
  },
];

// 22 solo remarks (10 Sori merchant callouts + 12 townsfolk remarks), bilingual VI/EN.
export const SOLO_REMARKS = {
  any: [
    { id: 'solo-sori-catch', speakerId: 'Sori', vi: 'Cá tươi vừa cập bến, mời mọi người!', en: 'Fresh river catch just landed!' },
    { id: 'solo-sori-lotus', speakerId: 'Sori', vi: 'Đò sớm về rồi, sen nở đẹp lắm.', en: 'Morning boat is in—lotuses bloomed!' },
    { id: 'solo-sori-shrimp', speakerId: 'Sori', vi: 'Tôm sông nhảy tanh tách đây, ghé xem nào!', en: 'Lively river shrimp—come take a look!' },
    { id: 'solo-sori-crab', speakerId: 'Sori', vi: 'Cua đồng chắc thịt, nấu canh tuyệt lắm!', en: 'Sweet river crabs for tonight’s broth!' },
    { id: 'solo-sori-barge', speakerId: 'Sori', vi: 'Thuyền vừa qua rặng lau, gió êm ghê.', en: 'Glided past the reeds—calm river today.' },
    { id: 'solo-sori-whisper', speakerId: 'Sori', vi: 'Sáng chèo ngang thấy mé lau ánh lên tia sáng!', en: 'Saw a faint glint by the eastern reeds!' },
    { id: 'solo-nam-orange', speakerId: 'Nam', vi: 'Rổ cam này vỏ mỏng, mọng nước.', en: 'These oranges have such thin skin.' },
    { id: 'solo-nam-cherry', speakerId: 'Nam', vi: 'Cây anh đào phía tây già nhất làng mình đấy.', en: 'That western cherry is our oldest tree.' },
    { id: 'solo-khoi-display', speakerId: 'Khoi', vi: 'Sắp xếp gọn gàng cho khách dễ chọn.', en: 'Neating up the fruit display.' },
    { id: 'solo-khoi-guild', speakerId: 'Khoi', vi: 'Hội quán nay đông người bàn bên Bàn Chiến Lược.', en: 'Folks crowded the Guild’s War Table today.' },
    { id: 'solo-mai-current', speakerId: 'Mai', vi: 'Dòng sông hôm nay chảy êm thật.', en: 'The current drifts so calmly.' },
    { id: 'solo-mai-relic', speakerId: 'Mai', vi: 'Nghe đồn dưới rễ cây có suối sáng màu ngọc.', en: 'Rumor speaks of a turquoise root spring.' },
    { id: 'solo-linh-herbs', speakerId: 'Linh', vi: 'Mùi thảo mộc quyện với gió sông.', en: 'Herbs and river breeze together.' },
    { id: 'solo-tung-rope', speakerId: 'Tung', vi: 'Sợi dây neo buộc chắc rồi nhé.', en: 'Boat rope is nice and snug.' },
  ],
  sunny: [
    { id: 'solo-sori-sunny', speakerId: 'Sori', vi: 'Nắng vàng rực rỡ, chèo thuyền thật thích!', en: 'Golden sun—great morning to row!' },
    { id: 'solo-linh-sunny', speakerId: 'Linh', vi: 'Nắng ấm thế này, phơi trà thơm cả góc chợ.', en: 'Warm sun brings out the tea’s sweet scent.' },
  ],
  blossom: [
    { id: 'solo-sori-blossom', speakerId: 'Sori', vi: 'Hoa anh đào trôi dọc theo mạn thuyền.', en: 'Petals are drifting past my boat!' },
    { id: 'solo-mai-blossom', speakerId: 'Mai', vi: 'Một cơn gió xuân thôi mà rợp sắc hồng.', en: 'One spring breeze paints the plaza pink.' },
  ],
  rain: [
    { id: 'solo-sori-rain', speakerId: 'Sori', vi: 'Mưa rơi lách tách trên mặt nước xanh.', en: 'Raindrops dancing on the river.' },
    { id: 'solo-khoi-rain', speakerId: 'Khoi', vi: 'Kéo bạt che kỹ rồi, mời vào trú mưa!', en: 'Awning is snug—come wait out the rain!' },
  ],
  mist: [
    { id: 'solo-sori-mist', speakerId: 'Sori', vi: 'Sương sớm phủ kín cả bến đò rồi.', en: 'Mist wraps right around the pier.' },
    { id: 'solo-nam-mist', speakerId: 'Nam', vi: 'Đèn lồng trong sương dịu mắt quá.', en: 'Lanterns look dreamy through the mist.' },
  ],
};

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// Keep shoppers strictly inside bounds and comfortably clear of stalls/Sori/sec_river.
function enforceSafePos(x, y) {
  let sx = clamp(x, BOUNDS.minX, BOUNDS.maxX);
  let sy = clamp(y, BOUNDS.minY, BOUNDS.maxY);
  for (const obs of OBSTACLES) {
    const dx = sx - obs.x;
    const dy = sy - obs.y;
    const d = Math.hypot(dx, dy);
    if (d < obs.r) {
      if (d < 0.001) {
        sy = obs.y + obs.r;
      } else {
        const push = (obs.r - d) / d;
        sx += dx * push;
        sy += dy * push;
      }
      sx = clamp(sx, BOUNDS.minX, BOUNDS.maxX);
      sy = clamp(sy, BOUNDS.minY, BOUNDS.maxY);
    }
  }
  return { x: sx, y: sy };
}

function normalizeWeather(weatherId) {
  return WEATHER_SET.has(weatherId) ? weatherId : 'sunny';
}

function createRng(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pushHistory(ring, id, maxLen) {
  if (!id) return;
  ring.push(id);
  while (ring.length > maxLen) {
    ring.shift();
  }
}

function pickLeastRecentlyUsed(candidates, ring, rng) {
  let bestIdx = Infinity;
  const tied = [];
  for (const item of candidates) {
    const pos = ring.lastIndexOf(item.id);
    if (pos < bestIdx) {
      bestIdx = pos;
      tied.length = 0;
      tied.push(item);
    } else if (pos === bestIdx) {
      tied.push(item);
    }
  }
  return tied[Math.floor(rng() * tied.length)];
}

function computeAlpha(elapsedMs, durationMs) {
  if (elapsedMs <= 0 || elapsedMs >= durationMs) return 0;
  if (elapsedMs < FADE_IN_MS) return clamp(elapsedMs / FADE_IN_MS, 0, 1);
  const remaining = durationMs - elapsedMs;
  if (remaining < FADE_OUT_MS) return clamp(remaining / FADE_OUT_MS, 0, 1);
  return 1;
}

export function createMarketCrowd() {
  let rng = createRng(4817);
  let actors = [];
  let actorMap = new Map();
  let lastWeather = 'sunny';
  let simMs = 0;

  // Conversation state
  // activeConv: { kind: 'pair'|'solo', lines: [{ speakerId, vi, en, startMs, endMs }], endMs }
  let activeConv = null;
  let pendingMeetup = null; // { dialogue, meetup, speakerA, speakerB, waitMs }
  let nextChatCooldownMs = 950;
  let bubbleSeq = 0;
  let pairHistory = []; // Anti-repeat ring buffer (last PAIR_HISTORY_SIZE pair IDs)
  let soloHistory = []; // Anti-repeat ring buffer (last SOLO_HISTORY_SIZE solo IDs)
  let lastWeatherForced = false;
  let soloTurnToggle = false;
  let meetupCursor = 0;

  function makeActors() {
    actors = SHOPPER_DEFS.map((def, idx) => {
      const safe = enforceSafePos(def.home.x, def.home.y);
      return {
        id: def.id,
        role: def.role,
        nameVi: def.nameVi,
        nameEn: def.nameEn,
        color: def.color,
        speed: def.speed,
        x: safe.x,
        y: safe.y,
        dir: def.home.dir,
        step: 0,
        walkPhase: idx * 0.7,
        target: null, // { x, y, dir }
        pauseMs: 900 + idx * 550,
        locked: false,
      };
    });
    actorMap = new Map(actors.map((a) => [a.id, a]));
  }

  function pickNextWaypoint(actor) {
    for (let tries = 0; tries < 8; tries++) {
      const idx = Math.floor(rng() * WAYPOINTS.length);
      const wp = WAYPOINTS[idx];
      if (dist(actor.x, actor.y, wp.x, wp.y) > 24) {
        return { x: wp.x, y: wp.y, dir: wp.dir };
      }
    }
    const fallback = WAYPOINTS[0];
    return { x: fallback.x, y: fallback.y, dir: fallback.dir };
  }

  function pickPairDialogue(weatherId, forceWeather) {
    const weatherPairs = PAIR_DIALOGUES.filter((d) => d.weather === weatherId);
    const generalPairs = PAIR_DIALOGUES.filter((d) => d.weather === null);

    const freshWeather = weatherPairs.filter((d) => !pairHistory.includes(d.id));
    const freshGeneral = generalPairs.filter((d) => !pairHistory.includes(d.id));

    let chosen;
    if (forceWeather && weatherPairs.length > 0) {
      chosen =
        freshWeather.length > 0
          ? freshWeather[Math.floor(rng() * freshWeather.length)]
          : pickLeastRecentlyUsed(weatherPairs, pairHistory, rng);
    } else if (freshWeather.length > 0 && rng() < 0.35) {
      chosen = freshWeather[Math.floor(rng() * freshWeather.length)];
    } else if (freshGeneral.length > 0) {
      chosen = freshGeneral[Math.floor(rng() * freshGeneral.length)];
    } else {
      chosen = pickLeastRecentlyUsed(PAIR_DIALOGUES, pairHistory, rng);
    }

    pushHistory(pairHistory, chosen.id, PAIR_HISTORY_SIZE);
    return chosen;
  }

  function unlockAll() {
    for (const a of actors) {
      a.locked = false;
    }
  }

  function launchPairDialogue(dialogue, actorA, actorB) {
    unlockAll();
    // Orient pair toward each other cleanly.
    if (actorA.x <= actorB.x) {
      actorA.dir = 'right';
      actorB.dir = 'left';
    } else {
      actorA.dir = 'left';
      actorB.dir = 'right';
    }
    actorA.step = 0;
    actorB.step = 0;
    actorA.target = null;
    actorB.target = null;
    actorA.locked = true;
    actorB.locked = true;

    let cursor = 0;
    const lines = dialogue.lines.map((line) => {
      const speakerId = line.who === 0 ? actorA.id : actorB.id;
      const startMs = cursor;
      const endMs = startMs + LINE_MS;
      cursor = endMs + TURN_BEAT_MS;
      return {
        id: `b-${++bubbleSeq}`,
        speakerId,
        vi: line.vi,
        en: line.en,
        startMs,
        endMs,
      };
    });

    activeConv = {
      kind: 'pair',
      weather: dialogue.weather,
      speakers: [actorA.id, actorB.id],
      elapsedMs: 0,
      endMs: lines[lines.length - 1].endMs,
      lines,
    };
  }

  function launchSoloRemark(weatherId, preferWeather) {
    unlockAll();
    const weatherPool = SOLO_REMARKS[weatherId] || [];
    const basePool = preferWeather && weatherPool.length > 0
      ? weatherPool
      : rng() < 0.35
        ? [...weatherPool, ...SOLO_REMARKS.any]
        : SOLO_REMARKS.any;

    const fresh = basePool.filter((r) => !soloHistory.includes(r.id));
    const pick =
      fresh.length > 0
        ? fresh[Math.floor(rng() * fresh.length)]
        : pickLeastRecentlyUsed(basePool, soloHistory, rng);
    pushHistory(soloHistory, pick.id, SOLO_HISTORY_SIZE);

    const actor = actorMap.get(pick.speakerId);
    if (actor) {
      actor.step = 0;
      actor.pauseMs = Math.max(actor.pauseMs, SOLO_MS + 400);
    }

    activeConv = {
      kind: 'solo',
      weather: preferWeather ? weatherId : null,
      speakers: [pick.speakerId],
      elapsedMs: 0,
      endMs: SOLO_MS,
      lines: [
        {
          id: `b-${++bubbleSeq}`,
          speakerId: pick.speakerId,
          vi: pick.vi,
          en: pick.en,
          startMs: 0,
          endMs: SOLO_MS,
        },
      ],
    };
  }

  function scheduleNextMeeting(weatherId, forceWeather = false, reduced = false) {
    const dialogue = pickPairDialogue(weatherId, forceWeather);
    const actorA = actorMap.get(dialogue.speakers[0]);
    const actorB = actorMap.get(dialogue.speakers[1]);
    if (!actorA || !actorB) return;

    if (reduced) {
      // Do not walk shoppers under reduced motion; let them converse in place.
      launchPairDialogue(dialogue, actorA, actorB);
      return;
    }

    const meetup = MEETUPS[meetupCursor % MEETUPS.length];
    meetupCursor += 1;
    actorA.locked = true;
    actorB.locked = true;
    actorA.target = enforceSafePos(meetup.a.x, meetup.a.y);
    actorA.target.dir = meetup.a.dir;
    actorB.target = enforceSafePos(meetup.b.x, meetup.b.y);
    actorB.target.dir = meetup.b.dir;
    actorA.pauseMs = 0;
    actorB.pauseMs = 0;

    pendingMeetup = {
      dialogue,
      meetup,
      speakerA: actorA,
      speakerB: actorB,
      waitMs: 0,
    };
  }

  function releaseSpeakers(conv) {
    if (!conv) return;
    for (const id of conv.speakers) {
      const a = actorMap.get(id);
      if (a) {
        a.locked = false;
        a.pauseMs = 700 + rng() * 1400;
        a.target = null;
      }
    }
  }

  function moveActorToward(actor, target, dtMs) {
    const dx = target.x - actor.x;
    const dy = target.y - actor.y;
    const d = Math.hypot(dx, dy);
    const stepDist = actor.speed * dtMs;
    if (d <= stepDist + 0.6) {
      const safe = enforceSafePos(target.x, target.y);
      actor.x = safe.x;
      actor.y = safe.y;
      actor.dir = target.dir || actor.dir;
      actor.step = 0;
      return true;
    }

    // Steer gently around obstacles so straight paths never cut through Fruit Stall, Sori, or sec_river.
    let vx = dx / d;
    let vy = dy / d;
    for (const obs of OBSTACLES) {
      const ox = actor.x - obs.x;
      const oy = actor.y - obs.y;
      const od = Math.hypot(ox, oy);
      if (od < obs.r + 12 && od > 0.001) {
        const weight = (obs.r + 12 - od) / 12;
        vx += (ox / od) * weight * 1.4;
        vy += (oy / od) * weight * 1.4;
      }
    }
    const vLen = Math.hypot(vx, vy) || 1;
    vx /= vLen;
    vy /= vLen;

    const next = enforceSafePos(actor.x + vx * stepDist, actor.y + vy * stepDist);
    const mx = next.x - actor.x;
    const my = next.y - actor.y;
    actor.x = next.x;
    actor.y = next.y;

    if (Math.abs(mx) >= Math.abs(my)) {
      actor.dir = mx >= 0 ? 'right' : 'left';
    } else {
      actor.dir = my >= 0 ? 'down' : 'up';
    }

    actor.walkPhase += dtMs * 0.0085;
    const cycle = Math.floor(actor.walkPhase) % 4;
    actor.step = cycle === 1 ? 1 : cycle === 3 ? -1 : 0;
    return false;
  }

  function reset() {
    rng = createRng(4817);
    simMs = 0;
    lastWeather = 'sunny';
    activeConv = null;
    pendingMeetup = null;
    bubbleSeq = 0;
    pairHistory = [];
    soloHistory = [];
    lastWeatherForced = false;
    soloTurnToggle = false;
    meetupCursor = 0;

    makeActors();

    // Start with Linh & Tung already facing each other at the central compass (y = 206),
    // ready to chat within ~1.0s so the market feels immediately alive on entry.
    const linh = actorMap.get('Linh');
    const tung = actorMap.get('Tung');
    if (linh && tung) {
      linh.locked = true;
      tung.locked = true;
      linh.pauseMs = 0;
      tung.pauseMs = 0;
    }
    nextChatCooldownMs = 950;
  }

  function stepOnce(dtMs, weatherId, reduced) {
    simMs += dtMs;

    // React promptly whenever weather changes (triggers weather-reactive banter).
    if (weatherId !== lastWeather) {
      lastWeather = weatherId;
      lastWeatherForced = true;
      if (pendingMeetup) {
        pendingMeetup.speakerA.locked = false;
        pendingMeetup.speakerB.locked = false;
        pendingMeetup.speakerA.target = null;
        pendingMeetup.speakerB.target = null;
        pendingMeetup = null;
      }
      if (!activeConv) {
        nextChatCooldownMs = Math.min(nextChatCooldownMs, 650);
      } else if (activeConv.weather !== weatherId) {
        // Shorten remaining non-matching remark so the plaza reacts quickly.
        activeConv.endMs = Math.min(activeConv.endMs, activeConv.elapsedMs + 450);
        for (const l of activeConv.lines) {
          if (l.endMs > activeConv.endMs) l.endMs = activeConv.endMs;
        }
      }
    }

    // Advance active conversation timer.
    if (activeConv) {
      activeConv.elapsedMs += dtMs;
      if (activeConv.elapsedMs >= activeConv.endMs) {
        releaseSpeakers(activeConv);
        activeConv = null;
        nextChatCooldownMs = lastWeatherForced ? 450 : 1800 + rng() * 1400;
      }
    } else if (pendingMeetup) {
      if (reduced) {
        const { dialogue, speakerA, speakerB } = pendingMeetup;
        pendingMeetup = null;
        launchPairDialogue(dialogue, speakerA, speakerB);
      } else {
        pendingMeetup.waitMs += dtMs;
        const aDone = moveActorToward(pendingMeetup.speakerA, pendingMeetup.speakerA.target, dtMs);
        const bDone = moveActorToward(pendingMeetup.speakerB, pendingMeetup.speakerB.target, dtMs);
        const closeEnough =
          dist(
            pendingMeetup.speakerA.x,
            pendingMeetup.speakerA.y,
            pendingMeetup.speakerB.x,
            pendingMeetup.speakerB.y
          ) <= 44;
        if ((aDone && bDone) || (closeEnough && pendingMeetup.waitMs > 3000) || pendingMeetup.waitMs > 9500) {
          const { dialogue, speakerA, speakerB } = pendingMeetup;
          pendingMeetup = null;
          launchPairDialogue(dialogue, speakerA, speakerB);
        }
      }
    } else {
      nextChatCooldownMs -= dtMs;
      if (nextChatCooldownMs <= 0) {
        if (lastWeatherForced) {
          lastWeatherForced = false;
          // Immediate weather-reactive pair right at the speakers' spots if close, or via meetup.
          const pair = pickPairDialogue(weatherId, true);
          const a = actorMap.get(pair.speakers[0]);
          const b = actorMap.get(pair.speakers[1]);
          if (a && b && dist(a.x, a.y, b.x, b.y) <= 130) {
            launchPairDialogue(pair, a, b);
          } else {
            launchSoloRemark(weatherId, true);
          }
        } else if (simMs < 6000) {
          // Very first opening chat: Linh & Tung already face each other at the compass!
          const linh = actorMap.get('Linh');
          const tung = actorMap.get('Tung');
          const opening =
            PAIR_DIALOGUES.find(
              (d) => d.weather === weatherId && d.speakers[0] === 'Linh' && d.speakers[1] === 'Tung'
            ) || PAIR_DIALOGUES[0];
          pushHistory(pairHistory, opening.id, PAIR_HISTORY_SIZE);
          launchPairDialogue(opening, linh, tung);
        } else if (!soloTurnToggle) {
          soloTurnToggle = true;
          scheduleNextMeeting(weatherId, false, reduced);
        } else {
          soloTurnToggle = false;
          launchSoloRemark(weatherId, false);
        }
      }
    }

    // Update free-roaming shoppers (frozen in place when reduced === true).
    for (const actor of actors) {
      if (actor.locked) {
        if (reduced) actor.step = 0;
        continue;
      }
      if (reduced) {
        actor.step = 0;
        continue;
      }
      if (actor.pauseMs > 0) {
        actor.pauseMs -= dtMs;
        actor.step = 0;
        continue;
      }
      if (!actor.target) {
        actor.target = pickNextWaypoint(actor);
      }
      const arrived = moveActorToward(actor, actor.target, dtMs);
      if (arrived) {
        actor.target = null;
        actor.pauseMs = 1600 + rng() * 2400;
      }
    }
  }

  function update(dtMs, _clockMs = 0, weatherId = 'sunny', reduced = false) {
    if (!Number.isFinite(dtMs) || dtMs <= 0) return;
    const w = normalizeWeather(weatherId);
    let remaining = Math.min(dtMs, 10000);
    while (remaining > 0) {
      const slice = Math.min(remaining, 100);
      stepOnce(slice, w, Boolean(reduced));
      remaining -= slice;
    }
  }

  function getActors() {
    return actors.map((a) => ({
      id: a.id,
      role: a.role,
      color: a.color,
      x: Math.round(a.x * 10) / 10,
      y: Math.round(a.y * 10) / 10,
      dir: a.dir,
      step: a.step,
      nameVi: a.nameVi,
      nameEn: a.nameEn,
    }));
  }

  function getBubbles(t = (vi) => vi) {
    if (!activeConv) return [];
    const pick = typeof t === 'function' ? t : (vi) => vi;
    const out = [];
    for (const line of activeConv.lines) {
      if (activeConv.elapsedMs >= line.startMs && activeConv.elapsedMs < line.endMs) {
        const localElapsed = activeConv.elapsedMs - line.startMs;
        const duration = line.endMs - line.startMs;
        const alpha = computeAlpha(localElapsed, duration);
        if (alpha <= 0) continue;

        let speaker;
        let x;
        let y;
        if (line.speakerId === SORI.id) {
          speaker = pick(SORI.nameVi, SORI.nameEn);
          x = SORI.x;
          y = SORI.y;
        } else {
          const actor = actorMap.get(line.speakerId);
          if (!actor) continue;
          speaker = pick(actor.nameVi, actor.nameEn);
          x = Math.round(actor.x * 10) / 10;
          y = Math.round(actor.y * 10) / 10;
        }

        out.push({
          id: line.id,
          speaker,
          x,
          y,
          text: pick(line.vi, line.en),
          alpha: Math.round(alpha * 1000) / 1000,
        });
        if (out.length >= 2) break;
      }
    }
    return out;
  }

  // Initialize cleanly immediately on creation.
  reset();

  return {
    reset,
    update,
    getActors,
    getBubbles,
  };
}
