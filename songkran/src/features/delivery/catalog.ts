export const shops = [
  {
    id: 'krua',
    name: 'ครัวบ้านอารีย์',
    category: 'อาหาร',
    description: 'อาหารไทย · ผัดไทยและอาหารจานเดียว',
    image: 'noodles',
    rating: '4.9',
    minutes: '20–30',
    items: [
      { name: 'ผัดไทยกุ้งสด', price: 115 },
      { name: 'ผัดไทยเต้าหู้', price: 85 },
    ],
  },
  {
    id: 'berry',
    name: 'Berry & Bloom',
    category: 'ขนมหวาน',
    description: 'โฮมเมด · ของหวานและเบเกอรี',
    image: 'cake',
    rating: '4.8',
    minutes: '15–25',
    items: [
      { name: 'พานาคอตตาสตรอว์เบอร์รี', price: 95 },
      { name: 'เซตของหวานสองแก้ว', price: 180 },
    ],
  },
  {
    id: 'florist',
    name: 'ละมุน Flower Studio',
    category: 'ของขวัญ',
    description: 'ดอกไม้สด · ช่อดอกไม้และของขวัญ',
    image: 'flowers',
    rating: '4.9',
    minutes: '30–45',
    items: [
      { name: 'ช่อพาสเทลสำหรับคนพิเศษ', price: 490 },
      { name: 'ช่อดอกไม้ขนาดเล็ก', price: 290 },
    ],
  },
  {
    id: 'brew',
    name: 'Slow Morning Coffee',
    category: 'เครื่องดื่ม',
    description: 'กาแฟสเปเชียลตี · เครื่องดื่ม',
    image: 'coffee',
    rating: '4.7',
    minutes: '15–25',
    items: [
      { name: 'กาแฟดริปประจำวัน', price: 95 },
      { name: 'โคลด์บริว', price: 110 },
    ],
  },
  {
    id: 'bun',
    name: 'Bun District',
    category: 'อาหาร',
    description: 'เบอร์เกอร์ · อเมริกัน',
    image: 'burger',
    rating: '4.8',
    minutes: '20–35',
    items: [
      { name: 'คลาสสิกชีสเบอร์เกอร์', price: 165 },
      { name: 'ดับเบิลชีสเบอร์เกอร์', price: 215 },
    ],
  },
  {
    id: 'oven',
    name: 'เตาถ่าน Pizza Club',
    category: 'อาหาร',
    description: 'พิซซ่าเตาถ่าน · อิตาเลียน',
    image: 'pizza',
    rating: '4.8',
    minutes: '25–40',
    items: [
      { name: 'พิซซ่ามาร์เกริตา', price: 230 },
      { name: 'พิซซ่าชีส', price: 210 },
    ],
  },
  {
    id: 'everyday',
    name: 'Everyday Essentials',
    category: 'สินค้า',
    description: 'ของใช้ประจำวัน · สบู่และของหอม',
    image: 'goods',
    rating: '4.7',
    minutes: '20–35',
    items: [
      { name: 'สบู่เหลวล้างมือ', price: 120 },
      { name: 'ชุดของหอมสำหรับบ้าน', price: 350 },
    ],
  },
  {
    id: 'paper',
    name: 'Paper Room',
    category: 'สินค้า',
    description: 'เครื่องเขียน · สมุดและกระดาษ',
    image: 'stationery',
    rating: '4.8',
    minutes: '20–30',
    items: [
      { name: 'สมุดบันทึกปกคราฟต์', price: 95 },
      { name: 'ชุดเครื่องเขียน', price: 165 },
    ],
  },
  {
    id: 'sound',
    name: 'Sound Corner',
    category: 'สินค้า',
    description: 'อิเล็กทรอนิกส์ · หูฟังและอุปกรณ์',
    image: 'headphones',
    rating: '4.7',
    minutes: '25–40',
    items: [
      { name: 'หูฟังครอบหู', price: 690 },
      { name: 'หูฟังพร้อมกระเป๋าพกพา', price: 790 },
    ],
  },
];
export const itemKey = (id: string, index: number) => id + '-' + index;
export const products = shops.flatMap((shop) =>
  shop.items.map((item, index) => ({
    ...item,
    key: itemKey(shop.id, index),
    shop: shop.name,
    shopId: shop.id,
    category: shop.category,
    minutes: shop.minutes,
    rating: shop.rating,
    image: shop.image,
  })),
);
export const locations = ['อารีย์, กรุงเทพฯ', 'พญาไท, กรุงเทพฯ', 'สะพานควาย, กรุงเทพฯ'];
export const friends = [
  { name: 'มิน', address: 'บ้านมิน · ซอยอารีย์ 2 กรุงเทพฯ' },
  { name: 'ต้น', address: 'ออฟฟิศต้น · ถนนพหลโยธิน กรุงเทพฯ' },
];
export const vouchers = [
  { id: 'ship', title: 'ส่งฟรีทุกหมวด', value: 25, min: 0, label: 'ค่าส่ง', description: 'ลดค่าส่งทั้งอาหารและสินค้า' },
  {
    id: 'meal',
    title: 'มื้ออร่อยลดเพิ่ม',
    value: 40,
    min: 200,
    label: 'ส่วนลด',
    description: 'ลดท้ายบิลเมื่อซื้อครบ ฿200',
  },
  {
    id: 'gift',
    title: 'ของฝากแทนใจ',
    value: 80,
    min: 450,
    label: 'ส่วนลด',
    description: 'ลดท้ายบิลเมื่อซื้อครบ ฿450',
  },
  {
    id: 'welcome',
    title: 'ยินดีต้อนรับ',
    value: 20,
    min: 100,
    label: 'ส่วนลด',
    description: 'สิทธิพิเศษสำหรับออเดอร์แรก',
  },
  { id: 'winter', title: 'ส่งท้ายฤดูหนาว', value: 60, min: 300, label: 'ส่วนลด', description: 'แคมเปญสิ้นสุดแล้ว' },
];
export const stages = ['ร้านค้ารับออเดอร์', 'กำลังเตรียมสินค้า', 'กำลังจัดส่ง', 'จัดส่งสำเร็จ'];
export const directory = [
  ...friends,
  { name: 'พลอย', address: 'บ้านพลอย · ซอยพหลโยธิน 7 กรุงเทพฯ' },
  { name: 'นัท', address: 'ออฟฟิศนัท · ถนนประดิพัทธ์ กรุงเทพฯ' },
  { name: 'ฟ้า', address: 'บ้านฟ้า · ซอยราชครู กรุงเทพฯ' },
];
const tags: Record<string, string> = {
  paper: 'เครื่องเขียน ของขวัญ สมุด',
  sound: 'อิเล็กทรอนิกส์ เพลง ของขวัญ',
  krua: 'อาหารไม่เผ็ด อาหารไทย เส้น มื้อกลางวัน ไม่เผ็ด กุ้ง เที่ยง',
  berry: 'ขนม ของหวาน เค้ก วันเกิด สตรอเบอร์รี่',
  florist: 'ดอกไม้ ของขวัญให้เพื่อน วันเกิด วันครบรอบ',
  brew: 'กาแฟเย็น คาเฟ่ เครื่องดื่ม',
  everyday: 'ของใช้ ดูแลผิว ล้างมือ ของขวัญให้เพื่อน',
  oven: 'อาหารอิตาเลียน พิซซ่า ชีส',
  bun: 'อาหารอเมริกัน เบอร์เกอร์ เนื้อ ชีส',
};
export function matchesProduct(product: (typeof products)[number], query: string) {
  const text = [product.name, product.shop, product.category, tags[product.shopId]]
    .join(' ')
    .toLocaleLowerCase();
  return query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/)
    .every((term) => text.includes(term));
}
export function optionFor(category: string) {
  return ['สินค้า', 'ของขวัญ'].includes(category) ? 'ห่อของขวัญ' : 'เพิ่มขนาดพิเศษ';
}
