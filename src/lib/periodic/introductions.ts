import type { Localized } from "@/lib/model/types";

export const museumIntroduction: Localized = {
  zh: "博物把知识编成一张周期表。从一行代码的执行，到一座城市的变迁，每个元素都是一个可以循着文章深入探索的专题。",
  en: "The museum arranges knowledge as a periodic table. From the execution of a line of code to the changing life of a city, each element opens a topic to explore through its articles.",
};

export const topicIntroductions: Record<string, Localized> = {
  H: {
    zh: "从整数的整除到群的对称性，研究运算遵循的规则，以及不同对象何时具有相同的代数结构。",
    en: "From integer divisibility to group symmetry, explore the rules of operations and the structures that different objects share.",
  },
  Li: {
    zh: "拉伸一张曲面时，长度会变，洞的数量却可能保留。几何与拓扑用不同的尺度刻画空间。",
    en: "Stretching a surface changes its lengths but can preserve its holes. Geometry and topology describe space through different invariants.",
  },
  K: {
    zh: "给地图着色、为比赛排赛程，都要在有限选择中寻找结构。组合数学关心可行方案有哪些，又有多少种。",
    en: "Colouring a map and scheduling a tournament both involve finite choices. Combinatorics asks which arrangements work and how many exist.",
  },
  Na: {
    zh: "一条曲线的瞬时斜率如何决定整段路程？从极限、微分到积分，分析把局部变化与整体累积联系起来。",
    en: "How does an instantaneous speed determine distance travelled? Limits, derivatives and integrals connect local change with accumulation.",
  },
  Rb: {
    zh: "一次抽样能说明多少问题？从条件概率到区间估计，追踪证据怎样改变判断，以及判断中还剩多少不确定性。",
    en: "What can a sample tell us? Conditional probability and interval estimates describe how evidence changes a judgement and how much uncertainty remains.",
  },
  Cs: {
    zh: "把观测写成模型，再用残差和新样本检验它。这里讨论回归、模型选择，以及结论依赖哪些假设。",
    en: "Fit a model to observations, then test it against residuals and fresh samples. Explore regression, model selection and the assumptions behind an estimate.",
  },
  Fr: {
    zh: "把连续世界写成计算机能求解的近似问题，考察步长、舍入与误差如何影响最终答案。",
    en: "Turn a continuous problem into a numerical approximation and trace how step size, rounding and stability affect the answer.",
  },
  Be: {
    zh: "从摆的振动到绕过桥墩的水流，用力、动量和边界条件解释物体与流体如何运动。",
    en: "From a swinging pendulum to water flowing around a pier, forces, momentum and boundary conditions help explain motion.",
  },
  Mg: {
    zh: "热量怎样穿过墙壁，热机又能把多少热量转为功？沿能量流动考察温度、传热与效率。",
    en: "Follow energy through a wall or a heat engine to understand temperature, heat transfer and the limits of useful work.",
  },
  Ca: {
    zh: "琴弦、透镜和天线都留下波的痕迹。从传播与叠加出发，理解声音、光与电磁场。",
    en: "Strings, lenses and antennas all reveal wave behaviour. Propagation and interference connect sound, light and electromagnetic fields.",
  },
  Sr: {
    zh: "原子为何只在某些波长上发光？从能级、量子态和测量理解微观世界留下的实验信号。",
    en: "Why do atoms emit only particular wavelengths? Energy levels, quantum states and measurement connect microscopic models to experimental signals.",
  },
  Ba: {
    zh: "从成键和分子形状出发，考察反应为何发生、进行多快，以及不同条件下会走向哪里。",
    en: "Start with bonding and molecular shape to understand why reactions occur, how fast they proceed and which products form.",
  },
  Ra: {
    zh: "同种成分也能做出性质迥异的材料。沿晶粒、缺陷和加工过程，追踪微观结构如何改变强度与导电性。",
    en: "Materials with identical compositions can behave differently. Grain structure, defects and processing help explain their strength and conductivity.",
  },
  Sc: {
    zh: "两次测量为何会给出不同结果？沿单位、校准和不确定度，看看一个数值怎样成为可比较的观测。",
    en: "Trace a measurement through its units, calibration and uncertainty to understand why repeated readings differ and how they can be compared.",
  },
  Y: {
    zh: "显微镜和望远镜怎样把微弱信号变成证据？这里关注仪器的分辨率、噪声和观测边界。",
    en: "How do microscopes and telescopes turn weak signals into evidence? Resolution, noise and detection limits shape what an instrument can show.",
  },
  Ti: {
    zh: "机器要记住多少过去，才能识别一串符号？从有限自动机到文法，比较不同模型能识别的语言。",
    en: "How much history must a machine remember to recognise a string? Automata and grammars distinguish different classes of languages.",
  },
  Zr: {
    zh: "有些问题无论等多久都没有通用算法。借助归约与停机问题，辨认可计算的边界。",
    en: "Some problems admit no general algorithm, however long it runs. Reductions and the halting problem help locate that boundary.",
  },
  Hf: {
    zh: "输入规模扩大后，时间和空间开销怎样增长？用复杂度类别比较问题的困难程度。",
    en: "As inputs grow, how do time and memory requirements scale? Complexity classes let us compare the difficulty of problems.",
  },
  Rf: {
    zh: "把系统应当满足的性质写成规格，再用模型检查或证明寻找反例，核对实现与规格是否一致。",
    en: "Write a system property as a specification, then use model checking or proofs to test whether an implementation satisfies it.",
  },
  V: {
    zh: "同一个问题可以写成函数组合、对象协作或状态变换。比较这些写法，理解语言设计怎样塑造程序。",
    en: "One problem can be expressed with function composition, cooperating objects or state transitions. Compare how language design shapes the program.",
  },
  Nb: {
    zh: "类型能在程序运行前说明什么？从类型推断、泛型与约束出发，看编译器如何检查程序之间的约定。",
    en: "What can be known before a program runs? Inference, generics and constraints let a compiler check agreements between parts of a program.",
  },
  Ta: {
    zh: "沿一段源码走过语法树、中间表示和指令选择，观察编译器怎样在保留语义的同时改变代码。",
    en: "Follow source code through syntax trees, intermediate representations and instruction selection as a compiler transforms it while preserving meaning.",
  },
  Db: {
    zh: "追踪一个值可能从哪里来、流向哪里。控制流和数据流分析帮助解释程序在不同执行路径上的行为。",
    en: "Trace where a value might originate and where it might go. Control-flow and data-flow analysis reveal behaviour across execution paths.",
  },
  Cr: {
    zh: "当多个任务同时等待处理器，内核先运行谁？考察线程、上下文切换，以及响应时间与公平之间的取舍。",
    en: "When several tasks need a processor, which runs first? Threads and context switches reveal the trade-offs between responsiveness and fairness.",
  },
  Mo: {
    zh: "进程看到的地址怎样落到物理内存？沿一次访存理解页表、缺页和页面置换。",
    en: "Follow a memory access from a process address to physical memory through page tables, faults and replacement decisions.",
  },
  W: {
    zh: "一次文件写入何时才算落盘？沿目录、缓存与块设备，理解文件系统怎样组织数据并兑现持久性。",
    en: "When is a file write durable? Follow directories, caches and block devices to see how file systems organise and persist data.",
  },
  Sg: {
    zh: "对象怎样分配，失去引用后又如何回收？观察运行时在吞吐、内存占用和停顿之间的取舍。",
    en: "How are objects allocated and reclaimed? Runtime design balances throughput, memory use and pauses.",
  },
  Mn: {
    zh: "数据包要跨过哪些网络才能抵达目的地？从地址、转发与路由选择看互联网如何连接彼此独立的网络。",
    en: "Follow a packet across independent networks through addressing, forwarding and route selection.",
  },
  Tc: {
    zh: "发送端如何知道该发多快？从确认、丢包与往返时延，理解传输协议怎样在共享链路上调节速率。",
    en: "How does a sender decide how fast to transmit? Acknowledgements, loss and round-trip time guide rate control on a shared link.",
  },
  Re: {
    zh: "消息延迟、节点失联时，多台机器怎样对同一决定达成一致？从选主与日志提交理解共识。",
    en: "How can machines agree when messages arrive late or nodes go offline? Leader election and log commitment expose the mechanics of consensus.",
  },
  Bh: {
    zh: "同一份数据写入多个副本后，读者可能看到哪个版本？用复制、冲突处理和一致性模型解释读写结果。",
    en: "After a write reaches several replicas, which version can a reader observe? Replication and consistency models explain the possible outcomes.",
  },
  Fe: {
    zh: "从一次真实的功能变更倒推模块边界，比较不同技术栈在维护、部署和协作上的代价。",
    en: "Work backwards from a feature change to identify module boundaries and compare the maintenance, deployment and collaboration costs of different stacks.",
  },
  Ru: {
    zh: "从浏览器绘制第一帧，到组件响应一次点击，沿页面生命周期理解渲染、状态管理和前端技术栈的取舍。",
    en: "Follow a page from its first paint to a click on a component. Rendering and state management reveal the trade-offs between frontend stacks.",
  },
  Os: {
    zh: "一个请求从路由进入服务，经过业务逻辑再返回响应。沿这条路径比较应用框架、接口设计和并发模型。",
    en: "Follow a request from routing through business logic to its response, comparing application frameworks, interface design and concurrency models.",
  },
  Hs: {
    zh: "一次代码修改怎样到达用户手里？把构建、测试、发布和回滚串起来，看工具如何缩短反馈时间。",
    en: "How does a code change reach its users? Build, test, release and rollback tools shorten the feedback loop.",
  },
  Co: {
    zh: "一条查询怎样选出执行计划，两笔事务又怎样避免互相干扰？从优化器与隔离级别观察数据库。",
    en: "How is a query plan chosen, and how do transactions avoid interfering? Look inside the optimiser and the guarantees of isolation.",
  },
  Rh: {
    zh: "记录写在什么地方，决定了之后能多快找到它。比较页、日志与索引在读放大和写放大上的取舍。",
    en: "Where a record is written affects how quickly it can be found. Pages, logs and indexes trade read costs against write costs.",
  },
  Ir: {
    zh: "先找到可能相关的候选，再决定谁排在前面。从索引、召回与排序理解搜索和推荐的异同。",
    en: "Find plausible candidates, then decide their order. Indexes, retrieval and ranking connect search engines with recommendation systems.",
  },
  Mt: {
    zh: "从原始记录到一张可复核的报表，沿途考察数据清洗、批流处理，以及统计口径如何保持一致。",
    en: "Follow raw records into a report that can be checked, through cleaning, batch and stream processing, and consistent metric definitions.",
  },
  Ni: {
    zh: "晶体管的电气行为如何组成可预测的逻辑？从开关、逻辑门和时序约束连接器件与数字电路。",
    en: "How does transistor behaviour become predictable logic? Switches, gates and timing constraints connect devices to digital circuits.",
  },
  Pd: {
    zh: "处理器怎样让多条指令同时推进？研究指令集、流水线与分支预测怎样影响执行时间。",
    en: "How can several instructions advance at once? Instruction sets, pipelines and branch prediction shape execution time.",
  },
  Pt: {
    zh: "数据放得离计算单元多远，往往决定等待多久。跟随一次读取穿过缓存、主存和芯片互连。",
    en: "Follow a read through caches, main memory and interconnects to see how distance and data movement shape latency.",
  },
  Ds: {
    zh: "在电量、内存和响应期限都有限的设备上，程序如何读取传感器并准时驱动硬件？",
    en: "How does a device read sensors and drive hardware on time when energy, memory and deadlines are tight?",
  },
  Cu: {
    zh: "从密钥、签名到协议参与者的信任假设，梳理密码学怎样让各方核验消息与身份。",
    en: "Keys, signatures and trust assumptions explain how parties verify messages and their correspondents.",
  },
  Ag: {
    zh: "系统怎样确认来者身份，又怎样决定他可以做什么？沿登录、会话和权限检查理解访问控制。",
    en: "How does a system recognise a visitor and decide what they may do? Follow sign-in, sessions and permission checks.",
  },
  Au: {
    zh: "从软件的信任边界出发，考察权限隔离、安全更新与防御设计怎样限制一次失误的影响。",
    en: "Trace trust boundaries through software to see how isolation, secure updates and defensive design limit the impact of mistakes.",
  },
  Rg: {
    zh: "数据从收集到删除会经过哪些人和系统？沿数据生命周期讨论最小化收集、匿名化与隐私权衡。",
    en: "Follow data from collection to deletion to examine minimisation, anonymisation and the trade-offs involved in protecting privacy.",
  },
  Zn: {
    zh: "延迟升高时，日志、指标和链路追踪分别能说明什么？把一次请求和整个系统的表现联系起来。",
    en: "When latency rises, what can logs, metrics and traces each tell us? Connect an individual request with system-wide behaviour.",
  },
  Cd: {
    zh: "先测出时间花在哪里，再判断改动是否有效。用剖析、基准测试和负载特征寻找真正的瓶颈。",
    en: "Measure where time goes before changing code. Profiling, benchmarks and workload characteristics help identify the actual bottleneck.",
  },
  Hg: {
    zh: "发布新版本和应对流量高峰都需要余量。结合负载、扩缩容和发布策略估算服务容量。",
    en: "New releases and traffic peaks both need headroom. Workload measurements, scaling and rollout strategies inform capacity planning.",
  },
  Cn: {
    zh: "故障发生后，怎样维持关键服务并恢复数据？从冗余、备份与恢复演练检验可靠性承诺。",
    en: "How can essential services continue and data be restored after a failure? Redundancy, backups and recovery drills put reliability claims to the test.",
  },
  B: {
    zh: "数组、链表、栈和队列各适合怎样的访问顺序？从内存布局和操作代价理解线性结构。",
    en: "Which access patterns suit arrays, lists, stacks and queues? Memory layout and operation costs explain their differences.",
  },
  Al: {
    zh: "如何快速判断一个值是否已经出现？从散列函数、碰撞与装载因子理解集合和映射。",
    en: "How can we tell quickly whether a value has appeared before? Hashing, collisions and load factors shape sets and maps.",
  },
  Ga: {
    zh: "有序数据怎样兼顾查找与插入？比较平衡树和多路索引，看树高与存储介质怎样影响代价。",
    en: "How can ordered data support both lookup and insertion? Compare balanced trees and multiway indexes across storage media.",
  },
  In: {
    zh: "取出最紧急的任务与统计一段区间，需要不同的结构。用堆和区间树分析更新与查询的代价。",
    en: "Choosing the next urgent task and aggregating a range call for different structures. Heaps and interval trees expose the costs of updates and queries.",
  },
  Tl: {
    zh: "道路、依赖和社交关系都能写成图。比较邻接表、矩阵与边集，看表示方式怎样改变遍历成本。",
    en: "Roads, dependencies and social ties can all be represented as graphs. Compare lists, matrices and edge sets to understand traversal costs.",
  },
  Nh: {
    zh: "从自动补全到全文匹配，研究怎样给字符序列建立索引，以及公共前缀能省去多少重复工作。",
    en: "From autocomplete to full-text matching, explore how character sequences are indexed and how shared prefixes reduce repeated work.",
  },
  C: {
    zh: "观察一个人怎样完成任务，往往比询问他喜不喜欢界面更有信息。用访谈与可用性测试发现设计问题。",
    en: "Watching someone complete a task reveals details that preference questions can miss. Interviews and usability tests help uncover design problems.",
  },
  Si: {
    zh: "换成键盘、读屏器或放大的文字，一项任务还能顺利完成吗？从真实使用条件检验设计。",
    en: "Can someone still complete a task with a keyboard, a screen reader or larger text? Real access needs put design decisions to the test.",
  },
  Ge: {
    zh: "按钮、导航和表单如何在不同页面保持一致？从信息层级、组件约定和设计变量组织界面。",
    en: "How do controls stay consistent across pages? Information hierarchy, component contracts and design tokens organise an interface.",
  },
  Sn: {
    zh: "点击、拖动或撤销之后，系统怎样让人知道发生了什么？沿动作与反馈观察操作体验。",
    en: "After a click, drag or undo, how does someone know what happened? Trace the link between an action and the feedback it receives.",
  },
  Pb: {
    zh: "同一组数据换一种编码，就可能引出另一个问题。研究比例尺、图形选择和交互筛选如何支持探索。",
    en: "A different encoding can invite a different question about the same data. Scales, graphical marks and filters shape exploration.",
  },
  Fl: {
    zh: "操作怎样变成玩家感受到的动作与空间？从游戏规则、输入延迟和虚拟环境理解沉浸感。",
    en: "How does an input become a felt action in a virtual space? Game rules, latency and environmental cues shape immersion.",
  },
  N: {
    zh: "透过细胞膜、细胞器与分子之间的协作，观察生命怎样获得物质、传递信息并维持秩序。",
    en: "Membranes, organelles and molecular interactions reveal how cells acquire resources, transmit information and maintain internal order.",
  },
  P: {
    zh: "个体的差异怎样传给后代，又如何在群体中改变？把遗传、变异与自然选择放在一起考察。",
    en: "How are differences inherited, and how do their frequencies change in populations? Heredity, variation and natural selection connect the two scales.",
  },
  As: {
    zh: "从一次野外观察或一件标本出发，追问物种如何辨认、分布在哪里，以及自然记录能留下什么证据。",
    en: "Start with a field observation or specimen to explore identification, geographic ranges and the evidence preserved in natural-history records.",
  },
  Sb: {
    zh: "动物怎样觅食、通信、合作和学习？把行为放回具体的环境与生活史中理解。",
    en: "How do animals forage, communicate, cooperate and learn? Habitat and life history give those behaviours context.",
  },
  Bi: {
    zh: "一个物种的变化会怎样沿食物网传递？从栖息地、种群和长期监测理解生态保护。",
    en: "How does a change in one species travel through a food web? Habitat, populations and long-term monitoring inform conservation.",
  },
  Mc: {
    zh: "呼吸、循环和代谢如何共同维持身体运转？从器官之间的联系理解人体调节与健康。",
    en: "How do breathing, circulation and metabolism sustain the body? Connections between organs reveal how physiological regulation works.",
  },
  O: {
    zh: "岩层中的先后关系、化石与矿物记录了什么？沿地质证据重建漫长的地球历史。",
    en: "What do strata, fossils and minerals record? Geological evidence helps reconstruct the sequence of events in Earth's history.",
  },
  S: {
    zh: "一滴水从云层落下，可能进入河流、地下或海洋。沿水的迁移理解流域、洋流与循环。",
    en: "A raindrop might enter a river, an aquifer or the ocean. Follow its movement through catchments, currents and the water cycle.",
  },
  Se: {
    zh: "一次降雨与几十年的气候趋势怎样联系？从大气运动、能量收支与观测记录理解不同时间尺度。",
    en: "How does a rainstorm relate to a climate trend? Atmospheric circulation, energy budgets and observations connect different timescales.",
  },
  Te: {
    zh: "行星、卫星和小天体为什么拥有不同的表面与轨道？用观测比较太阳系各处留下的形成线索。",
    en: "Why do planets, moons and small bodies have different surfaces and orbits? Compare observations for clues to how the solar system formed.",
  },
  Po: {
    zh: "远方的一束星光能告诉我们什么？通过光谱、亮度和运动，追踪恒星演化与星系结构。",
    en: "What can distant starlight reveal? Spectra, brightness and motion trace stellar evolution and galactic structure.",
  },
  Lv: {
    zh: "怎样从有限的天空观测推断宇宙的历史？比较星系红移、背景辐射与不同的宇宙模型。",
    en: "How can observations of a finite patch of sky inform a history of the universe? Compare redshifts and background radiation with cosmological models.",
  },
  F: {
    zh: "从一根梁的受力到一间屋的采光，观察材料、结构和工艺怎样共同塑造可居住的空间。",
    en: "From a load-bearing beam to daylight in a room, materials, structures and construction methods shape habitable space.",
  },
  Cl: {
    zh: "一条线路怎样改变城市里的出行选择？把车辆、道路、换乘与调度放在同一个运输网络中考察。",
    en: "How does a new route change travel choices? Vehicles, infrastructure, transfers and schedules interact within a transport network.",
  },
  Br: {
    zh: "设计图怎样变成尺寸合格、动作准确的零件？沿传动、反馈控制和加工工艺走进制造现场。",
    en: "How does a drawing become a part that fits and moves correctly? Follow transmissions, feedback control and machining into the workshop.",
  },
  I: {
    zh: "从能源到可用的动力，中途经历了哪些转换和损耗？比较发动机、电机与能源系统的效率。",
    en: "Trace the conversions and losses between an energy source and useful power. Engines, motors and energy systems offer different efficiencies.",
  },
  At: {
    zh: "一根纤维如何成为布，一块材料如何成为器物？从工具痕迹和制作工序读懂手艺。",
    en: "How does fibre become cloth or raw material become an object? Tool marks and production steps reveal the maker's craft.",
  },
  Ts: {
    zh: "同样的食材因火候、保存方式和产地而风味各异。沿制作过程理解烹饪技法与地方饮食。",
    en: "Heat, preservation and place can give the same ingredient very different flavours. Follow preparation methods into regional food traditions.",
  },
  He: {
    zh: "谁在讲述，读者又知道多少？从叙述视角、语言和结构细读作品，观察故事如何产生意义。",
    en: "Who tells the story, and what does the reader know? Voice, language and structure shape meaning on the page.",
  },
  Ne: {
    zh: "声音如何组织成可以辨认的音乐？从节奏、音色、和声与录音空间细听一段作品。",
    en: "How does sound become recognisable music? Listen closely to rhythm, timbre, harmony and recorded space.",
  },
  Ar: {
    zh: "线条、色层和印痕各能表达什么？比较绘画、插画与版画的材料、构图和复制方式。",
    en: "What can a line, a layer of colour or an impression convey? Materials, composition and reproduction distinguish drawing, painting and printmaking.",
  },
  Kr: {
    zh: "摄影者怎样用一次曝光安排时间和空间？从镜头、光线与取景理解影像中的选择。",
    en: "How does a photographer arrange time and space in one exposure? Lenses, lighting and framing reveal the choices behind an image.",
  },
  Xe: {
    zh: "当观众绕着作品行走，作品的意义也可能改变。考察雕塑与装置怎样使用体积、材料和场地。",
    en: "Meaning can change as a viewer moves around a work. Sculpture and installation use volume, materials and the site itself.",
  },
  Rn: {
    zh: "镜头之间的一次切换为何能改变情绪？从剪辑、运动与声音理解电影和动画的时间组织。",
    en: "Why can a cut change the mood of a scene? Editing, movement and sound organise time in film and animation.",
  },
  Og: {
    zh: "同一幕戏每次上演都略有不同。沿身体、舞台调度与观众的在场，理解现场表演。",
    en: "A scene changes a little with every performance. Bodies, staging and the presence of an audience shape what happens live.",
  },
  La: {
    zh: "找出第十大的数，需要把所有数排好吗？比较排序与选择算法对比较次数、内存和数据分布的要求。",
    en: "Must every item be sorted to find the tenth largest? Compare the comparisons, memory and input assumptions required by sorting and selection.",
  },
  Ce: {
    zh: "怎样找出一条最短路径，又如何连接整张网络？沿搜索、连通性和权重理解图算法。",
    en: "How do we find a shortest path or connect an entire network? Search, connectivity and edge weights guide graph algorithms.",
  },
  Pr: {
    zh: "面对庞大的选择树，哪些分支可以提前排除？从回溯、剪枝与对手决策理解组合搜索。",
    en: "Which branches of a large decision tree can be discarded early? Backtracking, pruning and an opponent's choices guide combinatorial search.",
  },
  Nd: {
    zh: "把大问题拆开时，哪些子问题值得保存？从状态、转移和最优子结构寻找高效解法。",
    en: "When a problem is broken down, which intermediate results are worth keeping? States and recurrences turn repeated work into dynamic programs.",
  },
  Pm: {
    zh: "从有限样本学到的规律能否用于新数据？用损失函数、验证和泛化误差审视统计学习。",
    en: "Will a pattern learned from a sample hold on new data? Loss functions, validation and generalisation error help answer that question.",
  },
  Sm: {
    zh: "一层层简单变换如何学到有用的特征？从表示、梯度与网络结构理解神经网络的学习过程。",
    en: "How do layers of simple transformations learn useful features? Representations, gradients and architecture shape neural learning.",
  },
  Eu: {
    zh: "行动会改变下一次观察到的世界。通过奖励、策略与探索，研究如何从连续决策中学习。",
    en: "An action changes what can be observed next. Rewards, policies and exploration shape learning through sequential decisions.",
  },
  Gd: {
    zh: "图像中的物体怎样与文字描述对应？从视觉特征到跨模态表示，研究不同感知信息如何对齐。",
    en: "How does an object in an image connect to a phrase? Visual features and cross-modal representations link different kinds of observations.",
  },
  Tb: {
    zh: "模型如何从上下文生成下一个词元，并将局部预测连成篇章？考察训练目标、解码与生成质量。",
    en: "How do next-token predictions turn context into a passage? Training objectives and decoding decisions shape the resulting text.",
  },
  Dy: {
    zh: "面对一项多步任务，系统如何分解目标、选择工具，并根据执行结果修正计划？",
    en: "How can a system decompose a multi-step task, choose tools and revise its plan in light of the results?",
  },
  Ho: {
    zh: "当上下文有限，哪些信息应保留、检索或遗忘？比较不同记忆设计对后续推理的影响。",
    en: "When context is limited, what should be retained, retrieved or forgotten? Memory designs change the evidence available for later reasoning.",
  },
  Er: {
    zh: "人怎样指挥、纠正或接管 AI 的工作？从界面反馈、可控性与分工讨论人机协作。",
    en: "How can people direct, correct or take over an AI system's work? Feedback, control and the division of labour shape collaboration.",
  },
  Tm: {
    zh: "同一模型如何适应不同任务和资源预算？比较数据选择、微调与参数高效适配的方法。",
    en: "How can one model adapt to different tasks and resource budgets? Compare data selection, fine-tuning and parameter-efficient adaptation.",
  },
  Yb: {
    zh: "模型训练完成后，怎样在真实负载下及时作答？沿批处理、缓存和量化权衡速度、成本与质量。",
    en: "How can a trained model respond under real load? Batching, caching and quantisation trade speed and cost against output quality.",
  },
  Lu: {
    zh: "一次测试分数能说明模型的哪些行为？从评测样本、偏好与边界案例检验对齐目标。",
    en: "What does a benchmark score reveal about behaviour? Test cases, preferences and edge cases put alignment goals under scrutiny.",
  },
  Ac: {
    zh: "从一条街的名字、一张旧地图或一份地方档案入手，追踪城市空间与居民生活的变迁。",
    en: "A street name, an old map or a local record can reveal how urban spaces and the lives of residents changed together.",
  },
  Th: {
    zh: "人群迁移时也带走了语言、技艺与记忆。沿迁移路线考察不同文化相遇后的交换与改变。",
    en: "People carry languages, skills and memories as they move. Migration routes reveal exchanges and changes where cultures meet.",
  },
  Pa: {
    zh: "一件普通器物能留下怎样的历史？从衣食住行与日常劳动，重建生活在特定时代的感受。",
    en: "What history can an ordinary object preserve? Clothing, food, housing and work offer clues to everyday life in a particular time.",
  },
  U: {
    zh: "遗址中的位置关系为什么和器物本身同样重要？沿调查、记录与保存理解考古证据及遗产保护。",
    en: "Why does an object's position matter as much as the object itself? Survey, documentation and preservation give archaeological finds their context.",
  },
  Np: {
    zh: "同一个词怎样在不同地方变音、变义？从方言、接触与代际传递观察语言演变。",
    en: "How can a word change its sound and meaning across regions? Dialects, contact and transmission between generations reveal language change.",
  },
  Pu: {
    zh: "一段文字怎样从手稿走向不同读者？沿书写、印刷、出版与流通理解知识传播。",
    en: "How does a passage travel from manuscript to readers? Writing, printing, publishing and circulation shape the movement of knowledge.",
  },
  Am: {
    zh: "同一个问题在不同时代为什么会得到不同回答？重读论证及其语境，追踪概念的来路与分歧。",
    en: "Why does the same question receive different answers across eras? Arguments and their contexts reveal the histories of concepts and disagreements.",
  },
  Cm: {
    zh: "神话如何被讲述，仪式又怎样连接一个社群？从文本、器物与参与者的实践理解宗教传统。",
    en: "How is a myth told, and how does a ritual bring a community together? Texts, objects and lived practice illuminate religious traditions.",
  },
  Bk: {
    zh: "一项公共决策如何形成，又由谁监督？从制度、集体行动与问责考察治理过程。",
    en: "How is a public decision made, and who oversees it? Institutions, collective action and accountability shape governance.",
  },
  Cf: {
    zh: "一项权利如何被承认、解释和落实？沿法律文本、制度与公共争论追踪它在社会中的作用。",
    en: "How is a right recognised, interpreted and put into practice? Legal texts, institutions and public debate reveal its role in society.",
  },
  Es: {
    zh: "从一次交换出发，看价格、货币与信用如何协调陌生人之间的交易，也如何分配风险。",
    en: "Start with an exchange to see how prices, money and credit coordinate transactions between strangers and distribute risk.",
  },
  Fm: {
    zh: "工作怎样被分配、评价与报酬？从职业、组织和劳动关系理解工作场所里的合作与冲突。",
    en: "How is work assigned, evaluated and rewarded? Occupations, organisations and labour relations reveal cooperation and conflict in the workplace.",
  },
  Md: {
    zh: "家庭、社群与个人身份如何彼此塑造？沿亲属关系、归属感和日常交往理解社会联系。",
    en: "How do families, communities and identities shape one another? Kinship, belonging and everyday interaction reveal social ties.",
  },
  No: {
    zh: "人怎样感知、记住并作出选择？从观察和实验出发，辨别对心理与行为的不同解释。",
    en: "How do people perceive, remember and choose? Observation and experiment help distinguish competing explanations of behaviour.",
  },
  Lr: {
    zh: "为什么某些练习更容易留下长期记忆？从反馈、教学设计和学习环境考察知识怎样被掌握。",
    en: "Why does some practice lead to lasting learning? Feedback, instructional design and learning environments shape how knowledge is acquired.",
  },
};
