// The names and finishes come from the linked brand pages. RGB values and
// visual parameters are approximations for this demo, not instrument readings.
'use strict';
const CATEGORIES = {
  lip: { label:'唇妆', strength:76, icon:'lip' },
  cheek: { label:'腮红', strength:52, icon:'blush' },
  eye: { label:'眼影', strength:55, icon:'eye' },
  glow: { label:'高光', strength:56, icon:'sparkle' }
};
const PRODUCTS = [];
function series(category, brand, title, source, rows) {
  for (const [code,name,tone,finish,hex] of rows) {
    PRODUCTS.push({ id:category+'-'+brand+'-'+code, category, brand, title, source,
      code,name,tone,finish,color:'#'+hex });
  }
}
series('lip','Dior','烈艳蓝金唇膏 · Rouge Dior',
  'https://www.dior.com/en_us/beauty/products/rouge-dior-C035500849.html',[
  ['720','Icone','玫瑰豆沙','丝绒','AE4754'],
  ['999','Rouge Dior','经典正红','丝绒','C41E29'],
  ['100','Nude Look','裸粉奶茶','丝绒','BD7B6B'],
  ['772','Classic Rosewood','烟粉玫瑰','丝绒','A45660'],
  ['888','Strong Red','明艳橘红','丝绒','E34832'],
  ['849','Rouge Cinema','复古酒红','缎光','862737'],
  ['458','Paris','柔粉蔷薇','缎光','DB7887'],
  ['080','Red Smile','珊瑚红','缎光','EE5848'],
  ['200','Nude Touch','杏仁奶咖','丝绒','B4755B'],
  ['625','Mitzah','红棕陶土','丝绒','A54937'],
  ['777','Fahrenheit','枫叶砖红','丝绒','BC3C30'],
  ['964','Ambitious','浓郁莓果','丝绒','702439']
]);
series('lip','Dior','魅惑丰唇蜜 · Lip Maximizer',
  'https://www.dior.com/en_id/beauty/products/dior-addict-lip-maximizer-C031900001.html',[
  ['001','Pink','晶透浅粉','镜面','F29EAC'],['004','Coral','明亮珊瑚','镜面','F57E66'],
  ['007','Raspberry','覆盆子红','镜面','C93462'],['012','Rosewood','玫瑰木','镜面','BA6370'],
  ['015','Cherry','樱桃红','镜面','D53540'],['024','Intense Brick','焦糖砖红','镜面','A84731']
]);
series('lip','M·A·C','魅可丝滑哑光唇膏 · M·A·Cximal',
  'https://www.maccosmetics.com/products/m-a-cximal-silky-matte-lipstick',[
  ['Ruby Woo','Ruby Woo','蓝调正红','哑光','C21434'],['Chili','Chili','暖调砖红','哑光','AF3B28'],
  ['Velvet Teddy','Velvet Teddy','深调裸米','哑光','AD6D61'],['Mehr','Mehr','冷调烟粉','哑光','AB596D'],
  ['Russian Red','Russian Red','浓郁深红','哑光','A71529'],['Diva','Diva','勃艮第红','哑光','66152B'],
  ['Honeylove','Honeylove','裸杏奶茶','哑光','C98F78'],['Taupe','Taupe','红调棕褐','哑光','99543E'],
  ['Whirl','Whirl','灰调玫瑰棕','哑光','8D514F'],['Lady Danger','Lady Danger','亮橘红','哑光','E44128'],
  ['Soar','Soar','梅子粉','哑光','985365'],['Marrakesh','Marrakesh','红棕肉桂','哑光','913721']
]);
series('lip','NARS','流光润泽唇膏 · Afterglow Sensual Shine',
  'https://www.narscosmetics.com/USA/afterglow-sensual-shine-lipstick/0194251171722.html',[
  ['888','Dolce Vita','干燥玫瑰','水润','B1575F'],['777','Orgasm','蜜桃金粉','水润','ED887C'],
  ['208','Devotion','暖玫瑰','水润','C46567'],['222','Voltage','活力鲜红','水润','D51F34'],
  ['321','Turned On','莓果红','水润','AC284C'],['225','Show Off','红木棕','水润','74392E'],
  ['201','Voyeur','暖棕','水润','A66952'],['210','No Inhibitions','树莓粉','水润','D74271'],
  ['218','High Gear','珊瑚橘','水润','DC6249'],['277','Aragón','栗子红','水润','9F473A'],
  ['226','All In','鲜亮梅紫','水润','9C3160'],['227','Wild Ride','勃艮第红','水润','791F39']
]);
series('cheek','NARS','炫色腮红 · Powder Blush',
  'https://www.narscosmetics.com/USA/powder-blush/0194251163215.html',[
  ['777','Orgasm','蜜桃金粉','珠光','ED876F'],['900','Behave','柔雾藕粉','哑光','BA6E79'],
  ['888','Dolce Vita','干燥玫瑰','哑光','AC5059'],['901','Amour','暖粉','哑光','E26165'],
  ['920','Sex Appeal','浅蜜桃','哑光','F8AA91'],['921','Gina','橘杏','哑光','F1844E'],
  ['252','Torrid','暖珊瑚金','珠光','E3745F'],['950','Thrill','浅冷粉','哑光','EE91AB'],
  ['951','Dominant','虞美人粉','哑光','E84D63'],['952','Teased','紫红','哑光','D83776'],
  ['953','Exhibit A','明艳红','哑光','E32F25'],['955','Taj Mahal','蜜橘金','珠光','DB733B']
]);
series('eye','M·A·C','单色眼影 · Small Eye Shadow',
  'https://www.maccosmetics.com/products/small-eye-shadow?shade=Woodwinked',[
  ['Haux','Haux','玫瑰灰棕','缎光','8E6264'],['Soft Brown','Soft Brown','柔和杏棕','哑光','AD7357'],
  ['Satin Taupe','Satin Taupe','冷灰褐','珠光','806267'],['Espresso','Espresso','浓咖啡','哑光','533A31'],
  ['Sable','Sable','暖可可','珠光','906054'],['Amber Lights','Amber Lights','琥珀金','珠光','D78D46'],
  ['Omega','Omega','浅灰棕','哑光','A28975'],['Saddle','Saddle','橘棕','哑光','965730'],
  ['Woodwinked','Woodwinked','古铜金','珠光','AA7443'],['Cork','Cork','褐棕','缎光','936543'],
  ['Embark','Embark','深红棕','哑光','593233'],['Brulé','Brulé','奶油米','缎光','E7CCB0']
]);
series('glow','Dior','后台彩妆高光盘 · Glow Maximizer',
  'https://www.dior.com/en_us/beauty/products/dior-backstage-glow-maximizer-palette-E000000581.html',[
  ['001','Universal Glow','珍珠香槟','珠光','FBE4CF'],['003','Pearly Peach Glow','蜜桃光','珠光','FFC6A7'],
  ['004','Rose Gold Glow','玫瑰金','珠光','F7B3A3'],['005','Sunlit Amber Glow','琥珀金','珠光','DE995A'],
  ['006','Icy Rosy Glow','冰粉光','珠光','FCD4E5'],['007','Glazed Honey Glow','蜂蜜金','珠光','F5C386']
]);
const productById = id => PRODUCTS.find(p=>p.id===id);
const shadeName = p => p.code===p.name ? p.name : p.code+' '+p.name;
