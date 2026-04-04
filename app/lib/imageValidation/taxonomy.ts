/**
 * 礼物分类双轴 Taxonomy — version 2
 * 中文关键词来源：config YAML includes / triggers
 * 英文关键词用于 imageKeyword 图片匹配
 */

// ─── 类型定义 ─────────────────────────────────────────────────

export type PrimaryCategory =
  | "drinkware" | "stationery" | "tools" | "jewelry" | "home_fragrance"
  | "audio" | "lighting" | "bag" | "apparel" | "skincare" | "food"
  | "book" | "plant" | "electronics" | "toy"
  | "letter_keepsake" | "diy_kit" | "home_decor" | "office_desk"
  | "kitchen_dining" | "experience_gift" | "digital_gift" | "pet_gift"
  | "sports_fitness" | "travel_outdoor" | "photo_memory"
  | "collectible_fandom" | "gift_set"
  | "unknown";

export type ModifierTag =
  | "customized" | "handwritten" | "handmade" | "engraved" | "photo_based"
  | "memorial" | "romantic" | "birthday" | "graduation" | "anniversary"
  | "healing" | "practical" | "decorative" | "luxury" | "cute" | "minimalist";

export interface TaxonomyEntry {
  category: PrimaryCategory;
  zh: string;        // 中文大类名
  keywords: string[];
}

export interface ModifierEntry {
  tag: ModifierTag;
  zh: string;
  keywords: string[];
}

export interface GiftIntent {
  primaryCategory: PrimaryCategory;
  modifiers: ModifierTag[];
}

/**
 * 图片风格提示
 * - hero_product : 单主体产品图，背景干净，优先选用
 * - flatlay      : 俯拍平铺，单主体明显时优先选用
 * - lifestyle    : 有场景/人物，需提高主物体判定门槛
 * - collage      : 拼贴多图，不确定性高，降级到中文关键词搜图
 */
export type ImageStyleHint = "hero_product" | "flatlay" | "lifestyle" | "collage";

// ─── 一级类目 ─────────────────────────────────────────────────

export const PRIMARY_TAXONOMY: TaxonomyEntry[] = [
  {
    category: "drinkware", zh: "饮水器皿",
    keywords: [
      "水杯", "保温杯", "马克杯", "水壶", "玻璃杯", "茶杯",
      "cup", "mug", "tumbler", "bottle", "flask", "thermos", "kettle",
    ],
  },
  {
    category: "stationery", zh: "文具纸品",
    keywords: [
      "钢笔", "签字笔", "铅笔", "笔记本", "手账本", "便利贴", "文具盒",
      "pen", "pencil", "notebook", "journal", "planner", "sticky note", "notepad",
    ],
  },
  {
    category: "tools", zh: "工具五金",
    keywords: [
      "螺丝刀", "扳手", "钳子", "锤子", "卷尺",
      "screwdriver", "wrench", "pliers", "hammer", "tape measure",
    ],
  },
  {
    category: "jewelry", zh: "饰品珠宝",
    keywords: [
      "项链", "手链", "戒指", "耳环", "手镯", "胸针",
      "necklace", "bracelet", "ring", "earring", "bangle", "brooch", "jewelry",
    ],
  },
  {
    category: "home_fragrance", zh: "香氛疗愈",
    keywords: [
      "香薰", "蜡烛", "扩香", "精油", "香薰机",
      "candle", "diffuser", "aromatherapy", "essential oil", "incense", "aroma",
    ],
  },
  {
    category: "audio", zh: "音频设备",
    keywords: [
      "耳机", "音箱", "蓝牙音箱",
      "earphone", "earbuds", "headphone", "speaker", "headset",
    ],
  },
  {
    category: "lighting", zh: "灯具氛围",
    keywords: [
      "台灯", "夜灯", "氛围灯", "小夜灯",
      "lamp", "night light", "desk lamp", "led light", "ambient light",
    ],
  },
  {
    category: "bag", zh: "包袋配件",
    keywords: [
      "背包", "双肩包", "手提包", "斜挎包", "钱包", "卡包", "钥匙扣",
      "bag", "backpack", "handbag", "wallet", "purse", "tote", "pouch", "crossbody",
    ],
  },
  {
    category: "apparel", zh: "穿戴服饰",
    keywords: [
      "外套", "毛衣", "围巾", "帽子", "袜子", "手套", "睡衣",
      "jacket", "sweater", "scarf", "hat", "socks", "gloves", "pajamas",
    ],
  },
  {
    category: "skincare", zh: "美妆护肤",
    keywords: [
      "护肤品", "面霜", "香水", "口红", "面膜", "身体乳",
      "skincare", "cream", "perfume", "lipstick", "mask", "lotion", "serum",
    ],
  },
  {
    category: "food", zh: "食品零食",
    keywords: [
      "巧克力", "茶叶", "咖啡", "坚果", "饼干", "糖果",
      "chocolate", "tea", "coffee", "nuts", "cookie", "candy", "snack",
    ],
  },
  {
    category: "book", zh: "书刊阅读",
    keywords: [
      "书", "漫画", "杂志", "绘本",
      "book", "novel", "comic", "magazine", "illustrated book",
    ],
  },
  {
    category: "plant", zh: "花植绿植",
    keywords: [
      "多肉", "盆栽", "花束", "绿植", "永生花",
      "plant", "succulent", "flower", "bouquet", "potted plant", "dried flower",
    ],
  },
  {
    category: "electronics", zh: "数码电子",
    keywords: [
      "手机", "平板", "键盘", "鼠标", "相机", "充电宝",
      "phone", "tablet", "keyboard", "mouse", "camera", "power bank", "charger",
    ],
  },
  {
    category: "toy", zh: "玩具模型",
    keywords: [
      "玩具", "拼图", "手办", "积木", "毛绒玩具",
      "toy", "puzzle", "figure", "building block", "lego", "stuffed animal",
    ],
  },
  {
    category: "letter_keepsake", zh: "信件纪念",
    keywords: [
      "手写信", "贺卡", "明信片", "情书", "信纸礼盒", "纪念信件",
      "letter", "greeting card", "postcard", "love letter",
    ],
  },
  {
    category: "diy_kit", zh: "DIY材料包",
    keywords: [
      "DIY材料包", "刺绣材料包", "编织材料包", "手工相册材料包", "拼装材料包",
      "diy kit", "craft kit", "embroidery kit", "knitting kit",
    ],
  },
  {
    category: "home_decor", zh: "家居摆件",
    keywords: [
      "摆件", "相框", "装饰画", "音乐盒", "雪花球", "桌面摆件",
      "decor", "picture frame", "music box", "snow globe", "ornament", "figurine",
    ],
  },
  {
    category: "office_desk", zh: "桌面办公",
    keywords: [
      "桌面收纳", "笔筒", "桌垫", "日历", "工位摆件", "电脑支架",
      "desk organizer", "pen holder", "desk mat", "calendar", "monitor stand",
    ],
  },
  {
    category: "kitchen_dining", zh: "厨房餐饮",
    keywords: [
      "餐具", "杯垫", "咖啡器具", "烘焙工具", "盘子", "刀叉",
      "cutlery", "coaster", "coffee equipment", "baking", "plate", "fork",
    ],
  },
  {
    category: "experience_gift", zh: "体验礼物",
    keywords: [
      "电影票", "演唱会票", "展览票", "SPA券", "课程体验券", "下午茶券",
      "ticket", "voucher", "experience", "spa", "workshop", "afternoon tea",
    ],
  },
  {
    category: "digital_gift", zh: "数字礼物",
    keywords: [
      "电子礼品卡", "会员卡", "月卡", "数字相册", "电子贺卡",
      "gift card", "membership", "subscription", "digital album",
    ],
  },
  {
    category: "pet_gift", zh: "宠物礼物",
    keywords: [
      "宠物玩具", "宠物零食", "宠物窝", "牵引绳", "猫抓板",
      "pet toy", "pet treat", "pet bed", "leash", "cat scratcher",
    ],
  },
  {
    category: "sports_fitness", zh: "运动健身",
    keywords: [
      "瑜伽垫", "跳绳", "哑铃", "护腕", "运动毛巾",
      "yoga mat", "jump rope", "dumbbell", "wrist guard", "sports towel",
    ],
  },
  {
    category: "travel_outdoor", zh: "出行户外",
    keywords: [
      "行李牌", "颈枕", "露营灯", "保温饭盒", "户外杯", "野餐垫",
      "luggage tag", "neck pillow", "camping lamp", "lunch box", "outdoor cup", "picnic mat",
    ],
  },
  {
    category: "photo_memory", zh: "照片纪念",
    keywords: [
      "照片书", "相册", "照片摆台", "拍立得相纸", "照片相框",
      "photo book", "photo album", "instax", "photo frame", "memory book",
    ],
  },
  {
    category: "collectible_fandom", zh: "收藏周边",
    keywords: [
      "盲盒", "徽章", "立牌", "吧唧", "周边", "限定收藏",
      "blind box", "badge", "standee", "merchandise", "limited edition", "collectible",
    ],
  },
  {
    category: "gift_set", zh: "礼盒套装",
    keywords: [
      "礼盒", "福袋", "伴手礼套装", "组合礼盒", "节日礼盒",
      "gift set", "gift box", "bundle", "hamper",
    ],
  },
];

// ─── 二级 Modifier ────────────────────────────────────────────

export const MODIFIER_TAXONOMY: ModifierEntry[] = [
  { tag: "customized",  zh: "定制",    keywords: ["定制", "专属", "私人订制", "个性化", "定做", "customize", "personalized"] },
  { tag: "handwritten", zh: "手写",    keywords: ["手写", "亲笔", "手写体", "handwritten"] },
  { tag: "handmade",    zh: "手工",    keywords: ["手工", "纯手作", "handmade"] },
  { tag: "engraved",    zh: "刻字",    keywords: ["刻字", "雕刻", "刻名", "engraved"] },
  { tag: "photo_based", zh: "照片相关", keywords: ["照片", "图片", "画像", "合照", "photo"] },
  { tag: "memorial",    zh: "纪念",    keywords: ["纪念", "留念", "珍藏", "memorial", "keepsake"] },
  { tag: "romantic",    zh: "浪漫",    keywords: ["情侣", "浪漫", "告白", "情人节", "romantic"] },
  { tag: "birthday",    zh: "生日",    keywords: ["生日", "生日礼物", "birthday"] },
  { tag: "graduation",  zh: "毕业",    keywords: ["毕业", "毕业季", "graduation"] },
  { tag: "anniversary", zh: "周年纪念", keywords: ["周年", "纪念日", "anniversary"] },
  { tag: "healing",     zh: "治愈",    keywords: ["治愈", "放松", "舒缓", "healing"] },
  { tag: "practical",   zh: "实用",    keywords: ["实用", "日常", "通勤", "practical"] },
  { tag: "decorative",  zh: "装饰性",  keywords: ["摆设", "装饰", "氛围", "decorative"] },
  { tag: "luxury",      zh: "高级感",  keywords: ["高级", "轻奢", "精致", "luxury", "premium"] },
  { tag: "cute",        zh: "可爱",    keywords: ["可爱", "萌", "少女心", "cute"] },
  { tag: "minimalist",  zh: "极简",    keywords: ["极简", "简约", "性冷淡风", "minimalist"] },
];
