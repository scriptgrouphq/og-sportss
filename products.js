// The whole shop in one list. Change names, prices, colours and sizes here; the 3D studio, the list and the cart follow.
export const SHOP = { currency: '$', whatsapp: '', printPrice: 3 }; // whatsapp: country code and number, digits only, e.g. 9639xxxxxxxx
const I = '#e8e4d9', K = '#14151a', CL = ['S', 'M', 'L', 'XL', 'XXL'], MEN = [40, 41, 42, 43, 44, 45], WOMEN = [36, 37, 38, 39, 40, 41];
const COLORS = [{ name: 'فحم', base: '#23262c', trim: '#15171b' }, { name: 'رمل', base: '#d9d4c7', trim: '#d9d4c7' }, { name: 'كحلي', base: '#22375c', trim: '#182743' }, { name: 'زيتوني', base: '#4d5a41', trim: '#39442f' }, { name: 'خمري', base: '#6d1522', trim: '#4f0e18' }];
const shirt = (id, name, line, price, look, more) => ({ id, kind: 'shirt', name, line, price, look, sizes: CL, ...more });
const sport = (id, name, line, price, color) => shirt(id, name, line, price, { long: true }, { colors: COLORS, color, print: true });
const tee = (id, name, line, price, look, color) => shirt(id, name, line, price, look, color == null ? {} : { colors: COLORS, color });
// shape: runner, high, chunky or flat; colours: up = upper, acc = side panels, sole, dark = lining, lace
const shoe = (id, name, line, price, shape, up, acc, sole, dark, lace, more) => ({ id, kind: 'shoe', name, line, price, shape, look: { up, acc, sole, dark, lace }, sizes: MEN, ...more });
export const SECTIONS = {
  m: { title: 'رجال', stations: [
    { id: 'shoes', title: 'الأحذية', text: 'فردة من كل نوع على الحائط. اختر الحذاء لترى مقاساته من كل الجهات.', types: ['Sneakers', 'رياضي', 'عالي الرقبة'], items: [
      shoe('s1', 'Runner أزرق', 'حذاء جري خفيف', 45, 'runner', '#1668a8', '#0b2c47', '#e9e8e3', '#1d1d20', '#1d1d20'), shoe('s2', 'High عاجي', 'Sneakers عالي الرقبة', 55, 'high', '#e6e0d2', '#23513f', '#efece4', '#23513f', '#23513f'),
      shoe('s3', 'Chunky ليل', 'نعل سميك وثبات عالٍ', 60, 'chunky', '#1c1d21', '#c4b08a', '#d8d2c4', '#101013', '#c4b08a'), shoe('s4', 'Flat أبيض', 'Sneakers يومي بسيط', 40, 'flat', '#f0eee8', '#f0eee8', '#f4f2ec', '#c9c4b8', '#f4f2ec'),
      shoe('s5', 'Runner جمر', 'حذاء تدريب', 45, 'runner', '#c23a1b', '#1a1a1d', '#efece4', '#1a1a1d', '#efece4'), shoe('s6', 'High ليل', 'Sneakers عالي الرقبة', 55, 'high', '#232428', '#8e1c2b', '#e7e3d9', '#131316', '#e7e3d9'),
      shoe('s7', 'Chunky ضباب', 'نعل سميك وثبات عالٍ', 60, 'chunky', '#8d949c', '#2b4c7e', '#eceae4', '#33363c', '#2b4c7e'), shoe('s8', 'Flat زيتون', 'Sneakers يومي بسيط', 40, 'flat', '#4d5a41', '#4d5a41', '#e5dcc6', '#2c3326', '#e5dcc6')] },
    { id: 'teams', title: 'ملابس الفرق', text: 'كنزات فرق نطبع عليها الاسم والرقم اللذين تريدهما.', types: ['كنزات', 'طباعة اسم ورقم'], items: [
      shirt('g1', 'خطوط الليل', 'أسود بخطوط عاجية', 20, { base: K, trim: I, ink: I, line: '#cfc9ba' }, { print: true }), shirt('g2', 'حزام', 'عاجي وحزام كحلي', 20, { base: '#e4dfd3', trim: '#1c3358', ink: '#1c3358', band: '#1c3358' }, { print: true }), shirt('g3', 'كحلي', 'كحلي وياقة ذهبية', 20, { base: '#1b3557', trim: '#c9a65a', ink: '#c9a65a' }, { print: true }),
      shirt('g4', 'خمري', 'خمري بحواف عاجية', 20, { base: '#74182a', trim: '#e6dcc6', ink: '#e6dcc6' }, { print: true }), shirt('g5', 'عاج', 'عاجي بحواف سوداء', 20, { base: '#e4dfd3', trim: K, ink: K }, { print: true }), shirt('g6', 'صنوبر', 'أخضر بحواف عاجية', 20, { base: '#20543f', trim: I, ink: I }, { print: true }), shirt('g7', 'وشاح', 'أسود بوشاح رملي', 20, { base: '#1c1d22', trim: '#c4b08a', ink: '#14151a', sash: '#c4b08a' }, { print: true })] },
    { id: 'sport', title: 'الملابس الرياضية', text: 'كنزات تدريب بكم طويل، بخمسة ألوان وخمسة مقاسات.', types: ['كنزات تدريب', '5 ألوان', 'طباعة اسم ورقم'], items: [
      sport('g8', 'إحماء', 'كنزة تدريب بكم طويل', 25, 1), sport('g9', 'سبرنت', 'كنزة جري خفيفة', 25, 0), sport('g10', 'تكتيك', 'كنزة تدريب بكم طويل', 25, 3), sport('g11', 'مناورة', 'كنزة تدريب بكم طويل', 25, 2), sport('g12', 'ماراثون', 'كنزة جري خفيفة', 25, 4), sport('g13', 'صافرة', 'كنزة تدريب بكم طويل', 25, 3), sport('g14', 'احتياط', 'كنزة تدريب بكم طويل', 25, 0)] },
    { id: 'daily', title: 'كل يوم', text: 'كنزات قطنية بسيطة تناسب كل يوم.', types: ['كنزات قطنية', '5 ألوان'], items: [
      tee('g15', 'أساسي', 'كنزة قطنية بلون واحد', 15, {}, 1), tee('g16', 'هادئ', 'كنزة قطنية بلون واحد', 15, {}, 4), tee('g17', 'واسع', 'كنزة قطنية بلون واحد', 15, {}, 3), tee('g18', 'إسفلت', 'رمادي وحزام أسود', 15, { base: '#3b3e45', trim: K, ink: I, band: K }), tee('g19', 'خيط أحمر', 'عاجي بخطوط خمرية', 15, { base: '#e4dfd3', trim: '#74182a', ink: '#74182a', line: '#74182a' }), tee('g20', 'ذهب', 'أسود وشعار ذهبي', 15, { base: '#1a1b20', trim: '#1a1b20', ink: '#c9a65a' }), tee('g21', 'نصفان', 'عاجي وكحلي', 15, { base: '#e9e5da', trim: '#22375c', ink: '#22375c', half: '#22375c' })] }] },
  f: { title: 'نساء', stations: [
    { id: 'shoes', title: 'أحذية النساء', text: 'فردة من كل نوع على الحائط. اختاري الحذاء لتري مقاساته من كل الجهات.', types: ['Sneakers', 'رياضي', 'عالي الرقبة'], items: [
      shoe('w1', 'Runner وردي', 'حذاء جري خفيف', 45, 'runner', '#dfa3ab', '#8a4a55', '#f1eeea', '#3a2a2e', '#f1eeea', { sizes: WOMEN }), shoe('w2', 'High حليب', 'Sneakers عالي الرقبة', 55, 'high', '#efe9df', '#e58aa5', '#f6f3ee', '#e58aa5', '#e58aa5', { sizes: WOMEN }),
      shoe('w3', 'Chunky لافندر', 'نعل سميك ومريح', 60, 'chunky', '#a99ac4', '#5d4c82', '#f1eeea', '#4a3f63', '#f1eeea', { sizes: WOMEN }), shoe('w4', 'Flat أبيض', 'Sneakers يومي بسيط', 40, 'flat', '#f3f1ec', '#f3f1ec', '#f7f5f0', '#e9b9c3', '#f7f5f0', { sizes: WOMEN }),
      shoe('w5', 'Runner رماد', 'حذاء تدريب', 45, 'runner', '#9da1a6', '#ff4f97', '#f1eeea', '#3b3d42', '#ff4f97', { sizes: WOMEN }), shoe('w6', 'High توت', 'Sneakers عالي الرقبة', 55, 'high', '#7a1f3d', '#f1e3d8', '#f4efe8', '#3d0f1f', '#f1e3d8', { sizes: WOMEN }),
      shoe('w7', 'Chunky كريم', 'نعل سميك ومريح', 60, 'chunky', '#e8d9c2', '#b98a64', '#f6f1e8', '#8a6748', '#f6f1e8', { sizes: WOMEN }), shoe('w8', 'Flat وردة', 'Sneakers يومي بسيط', 40, 'flat', '#e79ab0', '#e79ab0', '#f7f3ee', '#7c3c50', '#f7f3ee', { sizes: WOMEN })] }] }
};
export const lookOf = (p, c = p.color) => p.colors ? { ...p.look, ...p.colors[c] } : p.look;
