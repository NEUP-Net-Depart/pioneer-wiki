import type { Localized } from "@/lib/model/types";

export const disciplines = {
  computing: { zh: "计算与信息", en: "Computing & information" },
  nature: { zh: "数学与自然", en: "Mathematics & nature" },
  humanities: { zh: "人文与社会", en: "Humanities & society" },
  arts: { zh: "艺术与表达", en: "Arts & expression" },
  engineering: { zh: "工程与生活", en: "Engineering & everyday life" },
} satisfies Record<string, Localized>;

export type Discipline = keyof typeof disciplines;
export type Group = number | "Ln" | "An";

export interface AtlasElement {
  number: number;
  symbol: string;
  name: Localized;
  topic: Localized;
  section: Localized;
  period: number;
  row: number;
  column: number;
}

export interface AtlasFamily {
  group: Group;
  discipline: Discipline;
  name: Localized;
  field: Localized;
  elements: AtlasElement[];
}

type Entry = [number: number, symbol: string, nameZh: string, nameEn: string, topicZh: string, topicEn: string];
type Section = [zh: string, en: string, entries: Entry[]];

function family(
  group: Group,
  discipline: Discipline,
  name: Localized,
  field: Localized,
  sections: Section[],
): AtlasFamily {
  const elements = sections.flatMap(([zh, en, entries]) =>
    entries.map(([number, symbol, nameZh, nameEn, topicZh, topicEn]) => {
      const period = [2, 10, 18, 36, 54, 86, 118].findIndex((last) => number <= last) + 1;
      // The two detached rows both begin in column 3. Their chemical periods remain 6 and 7.
      const row = group === "Ln" ? 8 : group === "An" ? 9 : period;
      const column = group === "Ln" ? number - 57 + 3 : group === "An" ? number - 89 + 3 : group;
      return {
        number,
        symbol,
        name: { zh: nameZh, en: nameEn },
        topic: { zh: topicZh, en: topicEn },
        section: { zh, en },
        period,
        row,
        column,
      };
    }),
  );
  return { group, discipline, name, field, elements };
}

export const families: AtlasFamily[] = [
  family(
    1,
    "nature",
    { zh: "氢与碱金属", en: "Hydrogen & alkali metals" },
    { zh: "数学与统计", en: "Mathematics & statistics" },
    [
      [
        "数与结构",
        "Number & structure",
        [
          [1, "H", "氢", "Hydrogen", "数与代数结构", "Numbers & algebraic structures"],
          [3, "Li", "锂", "Lithium", "几何与拓扑", "Geometry & topology"],
          [19, "K", "钾", "Potassium", "离散数学与组合", "Discrete mathematics & combinatorics"],
        ],
      ],
      [
        "变化与推断",
        "Change & inference",
        [
          [11, "Na", "钠", "Sodium", "微积分与分析", "Calculus & analysis"],
          [37, "Rb", "铷", "Rubidium", "概率与随机过程", "Probability & stochastic processes"],
          [55, "Cs", "铯", "Caesium", "统计推断", "Statistical inference"],
          [87, "Fr", "钫", "Francium", "数值方法与数学建模", "Numerical methods & modelling"],
        ],
      ],
    ],
  ),
  family(
    2,
    "nature",
    { zh: "碱土金属", en: "Alkaline earth metals" },
    { zh: "物理、化学与材料", en: "Physics, chemistry & materials" },
    [
      [
        "场与运动",
        "Fields & motion",
        [
          [4, "Be", "铍", "Beryllium", "力学与流体", "Mechanics & fluids"],
          [12, "Mg", "镁", "Magnesium", "热与能量", "Heat & energy"],
          [20, "Ca", "钙", "Calcium", "波、光与电磁", "Waves, light & electromagnetism"],
        ],
      ],
      [
        "物质结构",
        "Structure of matter",
        [
          [38, "Sr", "锶", "Strontium", "量子与微观物理", "Quantum & microscopic physics"],
          [56, "Ba", "钡", "Barium", "分子与化学反应", "Molecules & chemical reactions"],
          [88, "Ra", "镭", "Radium", "材料结构与性质", "Material structures & properties"],
        ],
      ],
    ],
  ),
  family(3, "nature", { zh: "钪族", en: "Scandium group" }, { zh: "科学测量与仪器", en: "Measurement & instruments" }, [
    [
      "实验科学",
      "Experimental science",
      [
        [21, "Sc", "钪", "Scandium", "计量、标准与误差", "Metrology, standards & error"],
        [39, "Y", "钇", "Yttrium", "科学仪器与观测技术", "Instruments & observation"],
      ],
    ],
  ]),
  family(
    4,
    "computing",
    { zh: "钛族", en: "Titanium group" },
    { zh: "计算理论与形式方法", en: "Theory of computation" },
    [
      [
        "计算模型",
        "Models of computation",
        [
          [22, "Ti", "钛", "Titanium", "自动机与形式语言", "Automata & formal languages"],
          [40, "Zr", "锆", "Zirconium", "可计算性", "Computability"],
        ],
      ],
      [
        "复杂性与验证",
        "Complexity & verification",
        [
          [72, "Hf", "铪", "Hafnium", "计算复杂性", "Computational complexity"],
          [104, "Rf", "𬬻", "Rutherfordium", "形式化验证", "Formal verification"],
        ],
      ],
    ],
  ),
  family(5, "computing", { zh: "钒族", en: "Vanadium group" }, { zh: "程序语言与编译", en: "Languages & compilers" }, [
    [
      "语言设计",
      "Language design",
      [
        [23, "V", "钒", "Vanadium", "编程范式与语言设计", "Paradigms & language design"],
        [41, "Nb", "铌", "Niobium", "类型系统", "Type systems"],
      ],
    ],
    [
      "语言实现",
      "Language implementation",
      [
        [73, "Ta", "钽", "Tantalum", "编译与代码生成", "Compilation & code generation"],
        [105, "Db", "𬭊", "Dubnium", "程序分析", "Program analysis"],
      ],
    ],
  ]),
  family(
    6,
    "computing",
    { zh: "铬族", en: "Chromium group" },
    { zh: "操作系统与运行时", en: "Operating systems & runtimes" },
    [
      [
        "内核与资源",
        "Kernels & resources",
        [
          [24, "Cr", "铬", "Chromium", "进程与调度", "Processes & scheduling"],
          [42, "Mo", "钼", "Molybdenum", "虚拟内存", "Virtual memory"],
        ],
      ],
      [
        "程序执行",
        "Program execution",
        [
          [74, "W", "钨", "Tungsten", "文件系统与 I/O", "File systems & I/O"],
          [106, "Sg", "𬭳", "Seaborgium", "运行时与垃圾回收", "Runtimes & garbage collection"],
        ],
      ],
    ],
  ),
  family(
    7,
    "computing",
    { zh: "锰族", en: "Manganese group" },
    { zh: "网络与分布式系统", en: "Networks & distributed systems" },
    [
      [
        "网络通信",
        "Communication",
        [
          [25, "Mn", "锰", "Manganese", "互联网协议与路由", "Internet protocols & routing"],
          [43, "Tc", "锝", "Technetium", "传输与拥塞控制", "Transport & congestion control"],
        ],
      ],
      [
        "多机协同",
        "Distributed coordination",
        [
          [75, "Re", "铼", "Rhenium", "分布式协调与共识", "Coordination & consensus"],
          [107, "Bh", "𬭛", "Bohrium", "复制与一致性", "Replication & consistency"],
        ],
      ],
    ],
  ),
  family(
    8,
    "computing",
    { zh: "铁族", en: "Iron group" },
    { zh: "软件与应用工程", en: "Software & application engineering" },
    [
      [
        "应用设计与实现",
        "Application design & implementation",
        [
          [26, "Fe", "铁", "Iron", "应用架构与技术选型", "Application architecture & technology choices"],
          [44, "Ru", "钌", "Ruthenium", "Web 平台与前端工程", "Web platforms & frontend engineering"],
          [76, "Os", "锇", "Osmium", "后端服务与应用框架", "Backend services & application frameworks"],
        ],
      ],
      [
        "工程实践",
        "Engineering practice",
        [[108, "Hs", "𬭶", "Hassium", "开发工具与软件交付", "Developer tools & software delivery"]],
      ],
    ],
  ),
  family(
    9,
    "computing",
    { zh: "钴族", en: "Cobalt group" },
    { zh: "数据库、检索与数据工程", en: "Databases, retrieval & data engineering" },
    [
      [
        "数据库内核",
        "Database internals",
        [
          [27, "Co", "钴", "Cobalt", "查询处理与事务", "Query processing & transactions"],
          [45, "Rh", "铑", "Rhodium", "存储引擎与索引", "Storage engines & indexes"],
        ],
      ],
      [
        "检索与分析",
        "Retrieval & analytics",
        [
          [77, "Ir", "铱", "Iridium", "信息检索与推荐", "Information retrieval & recommendation"],
          [109, "Mt", "鿏", "Meitnerium", "数据管道与分析", "Data pipelines & analytics"],
        ],
      ],
    ],
  ),
  family(
    10,
    "computing",
    { zh: "镍族", en: "Nickel group" },
    { zh: "电子、芯片与体系结构", en: "Electronics, chips & architecture" },
    [
      [
        "器件与处理器",
        "Devices & processors",
        [
          [28, "Ni", "镍", "Nickel", "半导体与数字电路", "Semiconductors & digital circuits"],
          [46, "Pd", "钯", "Palladium", "处理器体系结构", "Processor architecture"],
        ],
      ],
      [
        "计算系统",
        "Computing systems",
        [
          [78, "Pt", "铂", "Platinum", "存储层次与互连", "Memory hierarchies & interconnects"],
          [110, "Ds", "𫟼", "Darmstadtium", "嵌入式系统", "Embedded systems"],
        ],
      ],
    ],
  ),
  family(
    11,
    "computing",
    { zh: "铜族", en: "Copper group" },
    { zh: "密码、安全与隐私", en: "Cryptography, security & privacy" },
    [
      [
        "密码与身份",
        "Cryptography & identity",
        [
          [29, "Cu", "铜", "Copper", "密码原理与协议", "Cryptographic principles & protocols"],
          [47, "Ag", "银", "Silver", "身份认证与访问控制", "Authentication & access control"],
        ],
      ],
      [
        "保护与防御",
        "Protection & defence",
        [
          [79, "Au", "金", "Gold", "软件与系统安全", "Software & system security"],
          [111, "Rg", "𬬭", "Roentgenium", "隐私与数据保护", "Privacy & data protection"],
        ],
      ],
    ],
  ),
  family(
    12,
    "computing",
    { zh: "锌族", en: "Zinc group" },
    { zh: "运维、性能与可靠性", en: "Operations, performance & reliability" },
    [
      [
        "观测与诊断",
        "Observation & diagnosis",
        [
          [30, "Zn", "锌", "Zinc", "日志、指标与追踪", "Logs, metrics & traces"],
          [48, "Cd", "镉", "Cadmium", "性能分析与优化", "Performance analysis & optimisation"],
        ],
      ],
      [
        "运行保障",
        "Operations",
        [
          [80, "Hg", "汞", "Mercury", "部署与容量规划", "Deployment & capacity planning"],
          [112, "Cn", "鿔", "Copernicium", "故障恢复与可靠性", "Failure recovery & reliability"],
        ],
      ],
    ],
  ),
  family(13, "computing", { zh: "硼族", en: "Boron group" }, { zh: "数据结构", en: "Data structures" }, [
    [
      "组织与访问",
      "Organisation & access",
      [
        [5, "B", "硼", "Boron", "线性结构与缓冲区", "Linear structures & buffers"],
        [13, "Al", "铝", "Aluminium", "哈希与集合", "Hashing & sets"],
      ],
    ],
    [
      "层级与索引",
      "Hierarchies & indexes",
      [
        [31, "Ga", "镓", "Gallium", "有序树与多路索引", "Ordered trees & multiway indexes"],
        [49, "In", "铟", "Indium", "优先队列与区间结构", "Priority queues & range structures"],
      ],
    ],
    [
      "关系与文本",
      "Relations & text",
      [
        [81, "Tl", "铊", "Thallium", "图与关系表示", "Graph & relation representations"],
        [113, "Nh", "鿭", "Nihonium", "字符串与文本索引", "Strings & text indexes"],
      ],
    ],
  ]),
  family(
    14,
    "computing",
    { zh: "碳族", en: "Carbon group" },
    { zh: "人机交互与数字媒介", en: "Human–computer interaction & digital media" },
    [
      [
        "理解使用者",
        "Understanding users",
        [
          [6, "C", "碳", "Carbon", "用户研究与可用性", "User research & usability"],
          [14, "Si", "硅", "Silicon", "无障碍与包容性设计", "Accessibility & inclusive design"],
        ],
      ],
      [
        "组织界面",
        "Interface design",
        [
          [32, "Ge", "锗", "Germanium", "界面结构与设计系统", "Interface architecture & design systems"],
          [50, "Sn", "锡", "Tin", "输入、操作与反馈", "Input, manipulation & feedback"],
        ],
      ],
      [
        "交互媒介",
        "Interactive media",
        [
          [82, "Pb", "铅", "Lead", "信息可视化与交互探索", "Information visualisation & exploration"],
          [114, "Fl", "𫓧", "Flerovium", "游戏与沉浸式交互", "Games & immersive interaction"],
        ],
      ],
    ],
  ),
  family(15, "nature", { zh: "氮族", en: "Nitrogen group" }, { zh: "生命、生态与健康", en: "Life, ecology & health" }, [
    [
      "生命机制",
      "Mechanisms of life",
      [
        [7, "N", "氮", "Nitrogen", "细胞与分子生命", "Cellular & molecular life"],
        [15, "P", "磷", "Phosphorus", "遗传与演化", "Genetics & evolution"],
      ],
    ],
    [
      "生物与环境",
      "Organisms & environments",
      [
        [33, "As", "砷", "Arsenic", "生物多样性与自然史", "Biodiversity & natural history"],
        [51, "Sb", "锑", "Antimony", "动物行为", "Animal behaviour"],
        [83, "Bi", "铋", "Bismuth", "生态系统与保护", "Ecosystems & conservation"],
      ],
    ],
    ["人体与健康", "Human biology", [[115, "Mc", "镆", "Moscovium", "人体生理与健康", "Human physiology & health"]]],
  ]),
  family(
    16,
    "nature",
    { zh: "氧族", en: "Oxygen group" },
    { zh: "地球、环境与宇宙", en: "Earth, environment & space" },
    [
      [
        "地球系统",
        "Earth systems",
        [
          [8, "O", "氧", "Oxygen", "岩石、地层与地球历史", "Rocks, strata & Earth history"],
          [16, "S", "硫", "Sulfur", "河流、海洋与水循环", "Rivers, oceans & the water cycle"],
          [34, "Se", "硒", "Selenium", "天气与气候", "Weather & climate"],
        ],
      ],
      [
        "天体与宇宙",
        "Astronomy",
        [
          [52, "Te", "碲", "Tellurium", "行星与太阳系", "Planets & the solar system"],
          [84, "Po", "钋", "Polonium", "恒星与星系", "Stars & galaxies"],
          [116, "Lv", "𫟷", "Livermorium", "宇宙学", "Cosmology"],
        ],
      ],
    ],
  ),
  family(17, "engineering", { zh: "卤素", en: "Halogens" }, { zh: "工程与生活", en: "Engineering & everyday life" }, [
    [
      "建成环境",
      "Built environments",
      [
        [9, "F", "氟", "Fluorine", "建筑与营造", "Architecture & construction"],
        [17, "Cl", "氯", "Chlorine", "交通与运输系统", "Transport systems"],
      ],
    ],
    [
      "机器与能源",
      "Machines & energy",
      [
        [35, "Br", "溴", "Bromine", "机械、控制与制造", "Mechanics, control & manufacturing"],
        [53, "I", "碘", "Iodine", "能源与动力工程", "Energy & power engineering"],
      ],
    ],
    [
      "工艺与日用",
      "Craft & domestic life",
      [
        [85, "At", "砹", "Astatine", "纺织、器物与手工艺", "Textiles, objects & crafts"],
        [117, "Ts", "鿬", "Tennessine", "饮食技法与风土", "Food techniques & traditions"],
      ],
    ],
  ]),
  family(18, "arts", { zh: "稀有气体", en: "Noble gases" }, { zh: "艺术与表达", en: "Arts & expression" }, [
    [
      "语言与声音",
      "Language & sound",
      [
        [2, "He", "氦", "Helium", "文学与叙事", "Literature & narrative"],
        [10, "Ne", "氖", "Neon", "音乐与声音艺术", "Music & sound art"],
      ],
    ],
    [
      "图像与造型",
      "Images & form",
      [
        [18, "Ar", "氩", "Argon", "绘画、插画与版画", "Painting, illustration & printmaking"],
        [36, "Kr", "氪", "Krypton", "摄影", "Photography"],
        [54, "Xe", "氙", "Xenon", "雕塑、装置与空间艺术", "Sculpture, installation & spatial art"],
      ],
    ],
    [
      "银幕与舞台",
      "Screen & stage",
      [
        [86, "Rn", "氡", "Radon", "电影与动画", "Film & animation"],
        [118, "Og", "鿫", "Oganesson", "戏剧、舞蹈与现场表演", "Theatre, dance & live performance"],
      ],
    ],
  ]),
  family(
    "Ln",
    "computing",
    { zh: "镧系", en: "Lanthanides" },
    { zh: "算法与人工智能", en: "Algorithms & artificial intelligence" },
    [
      [
        "经典算法与优化",
        "Classical algorithms & optimisation",
        [
          [57, "La", "镧", "Lanthanum", "排序与选择", "Sorting & selection"],
          [58, "Ce", "铈", "Cerium", "图算法与路径", "Graph algorithms & paths"],
          [59, "Pr", "镨", "Praseodymium", "组合搜索与博弈", "Combinatorial search & games"],
          [60, "Nd", "钕", "Neodymium", "动态规划与优化", "Dynamic programming & optimisation"],
        ],
      ],
      [
        "机器学习与生成",
        "Machine learning & generation",
        [
          [61, "Pm", "钷", "Promethium", "统计学习", "Statistical learning"],
          [62, "Sm", "钐", "Samarium", "神经网络与表示学习", "Neural networks & representation learning"],
          [63, "Eu", "铕", "Europium", "强化学习与决策", "Reinforcement learning & decisions"],
          [64, "Gd", "钆", "Gadolinium", "视觉与多模态", "Vision & multimodality"],
          [65, "Tb", "铽", "Terbium", "语言与生成模型", "Language & generative models"],
        ],
      ],
      [
        "智能体与交互",
        "Agents & interaction",
        [
          [66, "Dy", "镝", "Dysprosium", "规划与工具使用", "Planning & tool use"],
          [67, "Ho", "钬", "Holmium", "记忆与上下文", "Memory & context"],
          [
            68,
            "Er",
            "铒",
            "Erbium",
            "多智能体、人机协作与 AI 界面",
            "Multi-agent systems, human–AI collaboration & interfaces",
          ],
        ],
      ],
      [
        "模型工程与评测",
        "Model engineering & evaluation",
        [
          [69, "Tm", "铥", "Thulium", "训练与适配", "Training & adaptation"],
          [70, "Yb", "镱", "Ytterbium", "推理与部署", "Inference & deployment"],
          [71, "Lu", "镥", "Lutetium", "评测、对齐与模型行为", "Evaluation, alignment & model behaviour"],
        ],
      ],
    ],
  ),
  family("An", "humanities", { zh: "锕系", en: "Actinides" }, { zh: "人文与社会", en: "Humanities & society" }, [
    [
      "历史与地方",
      "History & place",
      [
        [89, "Ac", "锕", "Actinium", "城市与地方史", "Urban & local history"],
        [90, "Th", "钍", "Thorium", "迁徙与跨文化交流", "Migration & cultural exchange"],
        [91, "Pa", "镤", "Protactinium", "日常生活与物质文化史", "Everyday life & material history"],
        [92, "U", "铀", "Uranium", "考古与文化遗产", "Archaeology & heritage"],
      ],
    ],
    [
      "语言与思想",
      "Language & thought",
      [
        [93, "Np", "镎", "Neptunium", "语言、方言与演变", "Languages, dialects & change"],
        [94, "Pu", "钚", "Plutonium", "文字、书籍与传播", "Writing, books & communication"],
        [95, "Am", "镅", "Americium", "哲学与思想史", "Philosophy & intellectual history"],
        [96, "Cm", "锔", "Curium", "宗教、神话与仪式", "Religion, myth & ritual"],
      ],
    ],
    [
      "制度与公共生活",
      "Institutions & public life",
      [
        [97, "Bk", "锫", "Berkelium", "政治与公共治理", "Politics & governance"],
        [98, "Cf", "锎", "Californium", "法律与权利", "Law & rights"],
        [99, "Es", "锿", "Einsteinium", "经济、货币与交换", "Economics, money & exchange"],
        [100, "Fm", "镄", "Fermium", "劳动、组织与职业", "Labour, organisations & professions"],
      ],
    ],
    [
      "社会与个体",
      "Society & the individual",
      [
        [101, "Md", "钔", "Mendelevium", "家庭、社群与身份", "Family, community & identity"],
        [102, "No", "锘", "Nobelium", "心理与行为", "Psychology & behaviour"],
        [103, "Lr", "铹", "Lawrencium", "教育与学习", "Education & learning"],
      ],
    ],
  ]),
];
