import map from './village.tmj.json' with { type: 'json' };
const objects = map.layers.find((l) => l.name === 'World').objects;
const floor = objects.filter((o) => o.type === 'floor');
export const village = objects.filter((o) => o.type !== 'floor');
export const staff = {
  shop: 'Milo',
  care: 'Lyra',
  food: 'Hana',
  guild: 'Kael',
  forge: 'Bram',
  library: 'Auren',
};
export const jobs = {
  Hana: ['home', 'Mèo lạc', 'Lost cat'],
  Bram: ['field', 'Quặng sao', 'Star ore'],
  Lyra: ['food', 'Lá bạc hà', 'Mint'],
  Kael: ['library', 'Bản đồ cũ', 'Old chart'],
  Milo: ['guild', 'Túi tiền', 'Purse'],
};
export function names(t, playerName) {
  return {
    tree: t('Cây Sinh Mệnh', 'Life Tree'),
    garden: t('Vườn ánh sáng', 'Light garden'),
    gardenBook: t('Sổ vườn', 'Garden journal'),
    village: t('Làng Ánh Đèn', 'Lantern Village'),
    guild: t('Hội quán', 'Guild'),
    care: t('Trạm chăm sóc', 'Clinic'),
    food: t('Nhà bếp', 'Kitchen'),
    memory: t('Ký ức', 'Memory'),
    routes: t('Đường mòn', 'Trails'),
    library: t('Thư viện', 'Library'),
    shop: t('Tiệm Milo', 'Milo’s shop'),
    market: t('Chợ ven sông', 'Riverside market'),
    produce: t('Quầy trái cây', 'Fruit stall'),
    kitchen: t('Bếp trái cây', 'Fruit kitchen'),
    home: playerName ? t('Nhà của ' + playerName, playerName + '’s home') : t('Nhà của bạn', 'Your home'),
    forge: t('Lò rèn', 'Forge'),
    field: t('Hành trình', 'Journey'),
    exit: t('Ra ngoài', 'Exit'),
    bed: t('Nghỉ ngơi', 'Rest'),
    closet: t('Tủ đồ', 'Wardrobe'),
    crystal: t('Tinh thể', 'Crystal'),
    guardian: t('Thử thách', 'Challenge'),
    books: t('Nhật ký', 'Journal'),
    cat: t('Thú cưng', 'Pets'),
    board: t('Nhiệm vụ', 'Quests'),
    Minh: t('Bé Minh', 'Minh'),
    Mother: t('Mẹ', 'Mother'),
    Sori: 'Sori',
    Visitor: t('Khách phương xa', 'Traveler'),
  };
}
export function points(room, p) {
  const items =
    room === 'village' ? village.map((v) => ({ ...v })) : [{ name: 'exit', x: 240, y: 278, type: 'door' }];
  if (room === 'village') {
    items.push({name:'tree',x:396,y:174});
    if (p.activeDays >= 14) items.push({name:'garden', type:'door',x:538,y:190});
    if ((p.choices || []).length > 0) items.push({ name: 'Visitor', type: 'npc', x: 198, y: 174 });
  }
  if (room === 'garden') {
    items.push({name:'gardenBook', x:240, y:124});
    if ((p.stage || 0) >= 50) items.push({ name: 'Mother', type: 'npc', x: 300, y: 162 });
  }
  if (room === 'market') return [
    { name: 'exit', type: 'door', x: 52, y: 184 },
    { name: 'produce', x: 240, y: 148 },
    { name: 'Sori', type: 'npc', x: 340, y: 158 },
  ];
  if (room === 'village') items.push({ name: 'market', type: 'door', x: 615, y: 181 });
  if (room === 'home') {
    items.push(
      { name: 'bed', x: 126, y: 192 },
      { name: 'closet', x: 396, y: 142 },
      { name: 'cat', x: 236, y: 145 },
    );
    if ((p.stage || 0) >= 10) items.push({ name: 'Minh', type: 'npc', x: 196, y: 170 });
    if ((p.stage || 0) >= 50) items.push({ name: 'Mother', type: 'npc', x: 284, y: 170 });
  }
  if (staff[room]) {
    const npcX = room === 'food' || room === 'forge' ? 196 : 240;
    const boardPos =
      room === 'library' ? [172, 216] : room === 'care' ? [154, 216] : room === 'guild' ? [134, 216] : [138, 214];
    items.push(
      { name: staff[room], type: 'npc', x: npcX, y: 148 },
      { name: room === 'library' ? 'books' : 'board', x: boardPos[0], y: boardPos[1] },
    );
  }
  if (room === 'field') {
    items.push({ name: 'memory', x: 394, y: 198 }, { name: 'routes', x: 91, y: 150 });
    if (p.lantern === 3) items.push({ name: 'crystal', x: 242, y: 172 });
    else items.push({ name: 'guardian', x: 240, y: 134 });
  }
  for (const [npc, [place]] of Object.entries(jobs))
    if (place === room && p.errands?.[npc] === 1)
      items.push({ name: 'find' + npc, x: room === 'field' ? 112 : 329, y: 235 });
  return items;
}
const INTERIOR_BLOCKERS = {
  home: [
    [160, 111, 320, 126], // back console table
    [40, 111, 118, 194],  // bed & headboard
    [354, 111, 446, 134], // wardrobe
    [40, 205, 112, 254],  // bottom-left round table
    [392, 168, 446, 208], // nightstand
    [378, 215, 440, 254], // chest
  ],
  shop: [
    [152, 111, 328, 134], // back counter
    [40, 111, 116, 200],  // fabric racks
    [40, 202, 112, 254],  // scroll barrel
    [378, 126, 446, 254], // crystal & rug tables
  ],
  care: [
    [158, 111, 322, 134], // back counter
    [40, 111, 132, 254],  // left bed & planter
    [348, 111, 446, 254], // right bed & planter
  ],
  food: [
    [160, 111, 324, 136], // back hearth counter
    [40, 111, 116, 254],  // fruit crates & barrels
    [318, 144, 446, 224], // dining table & stools
    [396, 224, 446, 254], // bottom-right barrel
  ],
  guild: [
    [40, 111, 132, 162],  // left weapon rack & knight
    [156, 111, 324, 134], // back desk
    [348, 111, 446, 162], // right weapon rack & knight
    [40, 178, 108, 254],  // couch & shield stand
    [378, 178, 446, 254], // right armor & shield stand
  ],
  forge: [
    [160, 111, 324, 136], // back hearth counter
    [40, 111, 126, 152],  // anvil
    [40, 162, 116, 254],  // ore crates
    [372, 111, 446, 198], // gold ingots & grinder
    [376, 206, 446, 254], // water quench tub
  ],
  library: [
    [40, 111, 148, 140],  // left bookshelf
    [156, 111, 324, 136], // back desk
    [332, 111, 446, 140], // right bookshelf
    [40, 160, 162, 232],  // left reading table & chairs
    [320, 160, 446, 232], // right reading table & chairs
  ],
};

export function walkable(room, x, y) {
  if (room === 'market') return x >= 42 && x <= 440 && y >= 146 && y <= 236;
  if (room === 'village' && x >= 540 && x <= 622) {
    const deck = 175 - Math.round(Math.sin((x - 540) * 0.032) * 16);
    if (y >= deck && y <= deck + 24) return true;
  }
  if (room === 'village')
    return floor.some((f) => x >= f.x && y >= f.y && x <= f.x + f.width && y <= f.y + f.height);
  if (y > 286 || y < 85 || x < 50 || x > 430) return false;
  if (room === 'field' || room === 'garden') return true;
  if (y < 111 || (y > 250 && Math.abs(x - 240) > 32)) return false;
  const blockers = INTERIOR_BLOCKERS[room] || [];
  return !blockers.some(([x1, y1, x2, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2);
}
