/**
 * 物品大类配置
 * 每个大类包含中英文关键词，用于模糊归类匹配。
 * 扩展时只需在此文件增加词条，无需改动其他代码。
 */
export const ITEM_CATEGORIES: Record<string, string[]> = {
  drinkware: [
    "水杯", "保温杯", "马克杯", "水壶", "杯子", "茶杯", "咖啡杯", "玻璃杯",
    "cup", "mug", "tumbler", "bottle", "flask", "thermos", "kettle",
  ],
  stationery: [
    "钢笔", "铅笔", "圆珠笔", "笔记本", "手账本", "记事本", "便利贴",
    "pen", "pencil", "notebook", "journal", "planner", "sticky note", "notepad",
  ],
  tools: [
    "螺丝刀", "扳手", "钳子", "锤子",
    "screwdriver", "wrench", "pliers", "hammer", "toolkit",
  ],
  jewelry: [
    "项链", "手链", "戒指", "耳环", "手镯", "饰品",
    "necklace", "bracelet", "ring", "earring", "bangle", "jewelry",
  ],
  home_fragrance: [
    "香薰", "蜡烛", "扩香", "香皂", "精油",
    "candle", "diffuser", "aromatherapy", "essential oil", "incense",
  ],
  audio: [
    "耳机", "音箱", "蓝牙音箱", "耳麦",
    "earphone", "earbuds", "headphone", "speaker", "headset",
  ],
  lighting: [
    "台灯", "夜灯", "灯", "小夜灯", "氛围灯",
    "lamp", "night light", "desk lamp", "led light", "ambient light",
  ],
  bag: [
    "包", "背包", "手提包", "钱包", "单肩包", "双肩包", "皮包",
    "bag", "backpack", "handbag", "wallet", "purse", "tote", "pouch",
  ],
  apparel: [
    "衣服", "外套", "毛衣", "T恤", "裙子", "围巾", "帽子", "袜子",
    "shirt", "jacket", "sweater", "dress", "scarf", "hat", "socks", "hoodie",
  ],
  skincare: [
    "护肤品", "面霜", "精华", "口红", "香水", "化妆品", "护手霜",
    "skincare", "cream", "serum", "lipstick", "perfume", "makeup", "lotion",
  ],
  food: [
    "零食", "巧克力", "糖果", "茶叶", "咖啡", "坚果", "饼干",
    "chocolate", "candy", "tea", "coffee", "snack", "nuts", "cookie",
  ],
  book: [
    "书", "书籍", "漫画", "杂志", "绘本",
    "book", "novel", "comic", "magazine", "illustrated book",
  ],
  plant: [
    "植物", "多肉", "盆栽", "花", "花束", "绿植",
    "plant", "succulent", "flower", "bouquet", "potted plant",
  ],
  electronics: [
    "手机", "平板", "电脑", "键盘", "鼠标", "充电器", "数据线", "相机",
    "phone", "tablet", "laptop", "keyboard", "mouse", "charger", "camera",
  ],
  toy: [
    "玩具", "拼图", "模型", "手办", "公仔", "积木",
    "toy", "puzzle", "figure", "model", "building block", "lego",
  ],
};
