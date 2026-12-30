// The names and finishes come from the linked brand pages. RGB values and
// visual parameters are approximations for this demo, not instrument readings.
'use strict';
const CATEGORIES = {
  lip: { label:'唇妆', strength:76, icon:'lip' },
  foundation: { label:'底妆', strength:58, icon:'bottle' },
  cheek: { label:'腮红', strength:52, icon:'blush' },
  eye: { label:'眼影', strength:55, icon:'eye' },
  liner: { label:'眼线', strength:65, icon:'liner' },
  brow: { label:'眉笔', strength:60, icon:'brow' },
  lash: { label:'睫毛膏', strength:66, icon:'lash' },
  contour: { label:'修容', strength:45, icon:'contour' },
  glow: { label:'高光', strength:56, icon:'sparkle' }
};
const PRODUCTS = [];
function series(category, brand, title, source, rows) {
  for (const [code,name,tone,finish,hex,sample] of rows) {
    PRODUCTS.push({ id:category+'-'+brand+'-'+code, category, brand, title, source,
      swatchURL:sample?'https://www.dior.com/on/demandware.static/-/Sites-master_dior/default/'+sample:null,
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

// Foundation swatches are illustrative. Only the rows with a sample path
// are medians read from a brand's JPEG, never a measurement on a person.
series('foundation','Dior','锁妆水润粉底液 · Forever Skin Glow',
  'https://www.dior.com/en_us/beauty/products/dior-forever-skin-glow-E000001203.html',[
  ['00N','Neutral','中性调','水光','F4E0D1','dw79649508/Y0000149/Y0000149_E000001252_cs.jpg'],
  ['0CR','Cool Rosy','冷玫瑰调','水光','F7D7C3','dwa6284fa4/Y0000149/Y0000149_E000001265_cs.jpg'],
  ['0N','Neutral','中性调','水光','F4D9C4','dw40733fb2/Y0000149/Y0000149_E000001203_cs.jpg'],
  ['0W','Warm','暖调','水光','F0D3BA','dw6d7312bf/Y0000149/Y0000149_E000001283_cs.jpg'],
  ['1CR','Cool Rosy','冷玫瑰调','水光','F2D1BA','dw44d22cd1/Y0000149/Y0000149_E000001289_cs.jpg'],
  ['1N','Neutral','中性调','水光','F6CCB1','dw5706618c/Y0000149/Y0000149_E000001257_cs.jpg'],
  ['1W','Warm','暖调','水光','FAD6B9','dwd0a2e8b0/Y0000149/Y0000149_E000001266_cs.jpg'],
  ['1.5N','Neutral','中性调','水光','EFCCB1','dw779b4a43/Y0000149/Y0000149_E000001291_cs.jpg'],
  ['2CR','Cool Rosy','冷玫瑰调','水光','ECC3A9','dw417e2939/Y0000149/Y0000149_E000001226_cs.jpg'],
  ['2N','Neutral','中性调','水光','E6C3A6','dw7244c779/Y0000149/Y0000149_E000001270_cs.jpg'],
  ['2WO','Warm Olive','暖橄榄调','水光','E8C59F','dw83971ef8/Y0000149/Y0000149_E000001274_cs.jpg'],
  ['2W','Warm','暖调','水光','E9BF9B','dwd128e37b/Y0000149/Y0000149_E000001272_cs.jpg'],
  ['2.5N','Neutral','中性调','水光','ECC3A4','dwa62f6c2e/Y0000149/Y0000149_E000001263_cs.jpg'],
  ['3N','Neutral','中性调','水光','E2B08A','dw0e2700e1/Y0000149/Y0000149_E000001215_cs.jpg'],
  ['3W','Warm','暖调','水光','E6B18B','dw3d122511/Y0000149/Y0000149_E000001217_cs.jpg'],
  ['3CR','Cool Rosy','冷玫瑰调','水光','E9BA9E','dw0c200db8/Y0000149/Y0000149_E000001213_cs.jpg'],
  ['4N','Neutral','中性调','水光','E0A57D','dwadbebfb6/Y0000149/Y0000149_E000001245_cs.jpg'],
  ['4.5N','Neutral','中性调','水光','D0915D','dw72f09f66/Y0000149/Y0000149_E000001223_cs.jpg'],
  ['5N','Neutral','中性调','水光','BA7846','dwe14d1a46/Y0000149/Y0000149_E000001302_cs.jpg'],
  ['6N','Neutral','中性调','水光','AC6A49','dw08dc2c79/Y0000149/Y0000149_E000001312_cs.jpg'],
  ['7N','Neutral','中性调','水光','975D3F','dw7be6a071/Y0000149/Y0000149_E000001231_cs.jpg'],
  ['8N','Neutral','中性调','水光','895136','dw16d56d38/Y0000149/Y0000149_E000001235_cs.jpg'],
  ['9N','Neutral','中性调','水光','6E412B','dwd5428723/Y0000149/Y0000149_E000001237_cs.jpg'],
  ['10N','Neutral','中性调','水光','53321F','dw4e9f567b/Y0000149/Y0000149_E000001264_cs.jpg']
]);
series('foundation','M·A·C','柔雾粉底液 · Studio Fix Fluid SPF 15',
  'https://www.maccosmetics.com/products/studio-fix-fluid-spf-15-24hr-matte-foundation-oil-control',[
  ['NC10','NC10','浅米黄','柔雾','F5D9BB'],['NW13','NW13','浅桃粉','柔雾','F5D2C1'],
  ['NC15','NC15','浅暖米','柔雾','F1CBA8'],['NC20','NC20','奶油米','柔雾','EAC49E'],
  ['NW20','NW20','蜜桃米','柔雾','E7B498'],['NC25','NC25','暖米色','柔雾','DDB28D'],
  ['NC30','NC30','自然金','柔雾','D7A67E'],['NW30','NW30','暖桃棕','柔雾','C88D73'],
  ['NC40','NC40','焦糖金','柔雾','B68053'],['NC45','NC45','琥珀棕','柔雾','9F6849'],
  ['NW50','NW50','深红棕','柔雾','7E4733'],['NW60','NW60','浓可可','柔雾','522F25']
]);
series('foundation','NARS','光感粉底液 · Light Reflecting Foundation',
  'https://www.narscosmetics.com/USA/deauville-light-reflecting-foundation/0194251070469.html',[
  ['L2','Mont Blanc','浅中性','自然光泽','F3D6C7'],['L3','Gobi','浅黄调','自然光泽','F0D5AD'],
  ['L4','Deauville','中性浅桃','自然光泽','EDCCB6'],['L4.5','Vienna','浅冷调','自然光泽','EDBFAC'],
  ['L5','Fiji','浅暖调','自然光泽','E9BE96'],['M1','Punjab','金调','自然光泽','DDAD85'],
  ['M2','Santa Fe','中性调','自然光泽','D5A587'],['M3','Stromboli','暖黄调','自然光泽','CA9967'],
  ['MD2','Tahoe','中性棕','自然光泽','AD7351'],['MD4','Macao','暖橄榄棕','自然光泽','925F3D'],
  ['D1','Manaus','深冷棕','自然光泽','704237'],['D3','Iguaçu','深橄榄棕','自然光泽','543321']
]);

series('liner','CHANEL','防水眼线笔 · Stylo Yeux Waterproof',
  'https://www.chanel.com/us/makeup/p/187016/stylo-yeux-waterproof-long-lasting-eyeliner/',[
  ['20','Espresso','深咖啡','哑光','3D271F'],['10','Ébène','石板灰','哑光','343236'],
  ['88','Noir Intense','浓黑','哑光','171416']
]);
series('brow','CHANEL','防水眉笔 · Stylo Sourcils Waterproof',
  'https://www.chanel.com/us/makeup/p/183804/stylo-sourcils-waterproof-defining-longwear-eyebrow-pencil/',[
  ['808','Brun Clair','浅棕','自然','755443'],['810','Brun Profond','深棕','自然','44332D'],
  ['804','Blond Doré','金棕','自然','AB845E'],['802','Auburn','红棕','自然','93593F'],
  ['806','Blond Tendre','浅金棕','自然','B69978']
]);
series('lash','YSL','浓密睫毛膏 · Lash Clash',
  'https://www.yslbeautyus.com/our-news/drop-the-look/episode-2.html',[
  ['Black','Black','浓黑','浓密','161313'],['Brown','Brown','深棕','浓密','53332A']
]);
series('contour','Armani','丝缎修容液 · Luminous Silk Glow Liquid Bronzer',
  'https://www.giorgioarmanibeauty-usa.com/makeup/face/luminous-silk-collection/luminous-silk-glow-liquid-bronzer/A2600.html',[
  ['90','Light','浅暖棕','光泽','B57B59'],['100','Medium','中暖棕','光泽','985732'],
  ['110','Deep','深暖棕','光泽','6B3826']
]);
series('contour','CHANEL','健康亮采修容霜 · Les Beiges Healthy Glow Bronzing Cream',
  'https://www.chanel.com/us/makeup/p/185395/les-beiges-healthy-glow-bronzing-cream/',[
  ['390','Soleil Tan Bronze','日晒棕','柔雾','AE7552'],['395','Soleil Tan Deep Bronze','深古铜','柔雾','75422E']
]);
