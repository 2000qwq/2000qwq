// 好走演示数据：设施目录来自官方公开页面/项目报告，运行状态均为本地模拟。
const SOURCES = {
  project: { title: '项目开题报告现场观察', url: '' },
  bjAccessible: { title: '北京地铁：无障碍设施及服务', url: 'https://www.bjsubway.com/station/wzass/' },
  ruc4: { title: '京港地铁：人民大学站（4号线）', url: 'https://www.mtr.bj.cn/service/line/station/5d5a18eeb1ea0278b8fffd64.html' },
  ruc12: { title: '北京地铁：人民大学站（12号线）', url: 'https://www.bjsubway.com/station/xltcx/line12/2024-12-11/623.html' },
  szj10: { title: '北京地铁：苏州街站（10号线）', url: 'https://www.bjsubway.com/station/xltcx/line10/2013-08-23/171.html?sk=1' },
  szj16: { title: '京港地铁：苏州街站（16号线）', url: 'https://www.mtr.bj.cn/service/line/station/6585078711244c4ae1b3a2cc.html' },
  szjLayout: { title: '百度百科：苏州街站（站层结构）', url: 'https://bkso.baidu.com/item/%E8%8B%8F%E5%B7%9E%E8%A1%97%E7%AB%99/4337057' },
  hdhz4: { title: '京港地铁：海淀黄庄站（4号线）', url: 'https://xcx-www.mtr.bj.cn/service/line/station/5d5a18eeb1ea0278b8fffd63.html' },
  hdhz10: { title: '北京地铁：海淀黄庄站（10号线）', url: 'https://www.bjsubway.com/station/xltcx/line10/2013-08-23/172.html?sk=1' },
  hdhzLayout: { title: '百度百科：海淀黄庄站（站层结构）', url: 'https://bkso.baidu.com/item/%E6%B5%B7%E6%B7%80%E9%BB%84%E5%BA%84%E7%AB%99/4337065' },
  distances: { title: '京港地铁：4号线站间距信息', url: 'https://www.mtr.bj.cn/service/line/distable/line-4.html' },
  distances10: { title: '京港地铁：10号线站间距信息', url: 'https://www.mtr.bj.cn/service/line/distable/line-10.html' }
};

const STATIONS = [
  {
    id: 'ruc', name: '人民大学站', short: '人民大学', lines: ['4号线', '12号线'], area: '海淀区 · 中国人民大学周边',
    summary: '4号线与12号线换乘站。项目报告包含现场观察；运营方公开资料按线路分别列出设施。',
    sources: ['ruc4', 'ruc12', 'bjAccessible'],
    facts: ['项目报告：2026年9—10月限定时段观察', '报告记录六个出口 A1、A2、B、D、E、F 中 E、F 有坡道', '报告记录直梯两小时使用47次，轮椅使用者0次'],
    conflict: '现场报告与运营方按线路发布的出口/坡道归属需要逐口复核；本原型不合并推断。',
    observations: [
      {id:'ruc-field-counter',stationId:'ruc',line:'现场观察',name:'客服中心台面与坐姿交互',location:'报告未记录具体站厅/窗口方位',type:'低位交互观察',icon:'▤',origin:'report',entries:[],detail:'项目报告记录：客服中心台面约高 1.1 米，底部为封闭玻璃隔断；限定两小时观察中无人使用。该发现提示坐姿交互可能存在障碍，具体窗口位置与现状需现场复测。'},
      {id:'ruc-field-obstruction',stationId:'ruc',line:'现场观察',name:'站外通行空间占道',location:'具体出口与点位未记录',type:'站外通道观察',icon:'▧',origin:'report',entries:[],detail:'项目报告观察到站外空间存在非机动车、机动车占道现象，可能遮蔽或阻断无障碍路径。需要现场记录具体出口、位置、时间和通行影响。'},
      {id:'ruc-field-lift-use',stationId:'ruc',line:'现场观察',name:'直梯使用情况',location:'报告未标明具体直梯位置',type:'限定时段观察',icon:'↕',origin:'report',entries:[],detail:'项目报告记录两小时直梯使用 47 次：轮椅使用者 0 次、婴儿车 3 次、老人 11 次、其他 33 次。属于限定时段发现性观察，不应解释为长期客流统计。'}
    ],
    lineData: {
      '4号线': { source: 'ruc4', agency: '京港地铁', exits: ['B口', 'A1口', 'A2口', 'C口', 'D口'],
        facilities: [
          ['ruc4-lift-in', '站台至站厅直梯', '站台—站厅；具体厅位待现场定位', '直梯', '↕', '站台至站厅设有直升电梯。官方目录未给出每部电梯的精确地面坐标。', 'official', ['站厅', '站台']],
          ['ruc4-lift-out', 'B口通道直梯', 'B口通道—地面', '出入口直梯', '↕', '官方列为站厅至地面（B口通道）直梯。', 'official', ['B口']],
          ['ruc4-ramp', 'B口直梯外坡道', 'B口直梯外', '坡道', '⌁', '官方目录列有B口直梯外坡道；具体坡度、宽度、是否持续畅通待测。', 'official', ['B口']],
          ['ruc4-blind', '盲道', '站台、站厅、出入口通道及平台', '盲道', '⠿', '官方目录列有站台、站厅、出入口通道及出入口平台盲道。', 'official', []],
          ['ruc4-toilet', '无障碍卫生间', '往安河桥北方向车头一侧', '无障碍卫生间', '♧', '官方列出无障碍卫生间所在车头方向；准确车门位置与开放状态需现场确认。', 'official', []],
          ['ruc4-service', '乘客服务中心', '南厅（C、D口）、北厅（A1、A2、B口）', '服务设施', '⌂', '官方页面列出乘客服务中心所在站厅。柜台低位可达性未在页面说明。', 'official', []]
        ] },
      '12号线': { source: 'ruc12', agency: '北京地铁', exits: ['E口', 'F口'],
        facilities: [
          ['ruc12-lift-out', 'F口出入口直梯', 'F口；官方页面列出直梯，具体地面坐标待核实', '出入口直梯', '↕', '北京地铁官方页面将F口列为出入口直梯位置。', 'official', ['F口']],
          ['ruc12-lift-in', '站内直梯', '1号换乘、南厅西部、北厅西部', '站内直梯', '↕', '官方目录列出1号换乘、南厅西部、北厅西部直梯；每部梯的连续连接关系待现场确认。', 'official', ['站厅', '站台']],
          ['ruc12-ramp', 'E、F口坡道', 'E口、F口；窄坡道', '坡道', '⌁', '官方页面列为E口、F口窄坡道，直梯口另有宽坡道。', 'official', ['E口', 'F口']],
          ['ruc12-toilet', '无障碍卫生间', '两方向站台车尾位置', '无障碍卫生间', '♧', '官方页面列有两方向无障碍厕所；具体车门位置和开放状态需现场核验。', 'official', []],
          ['ruc12-blind', '盲道', '官方页面标注“有”', '盲道', '⠿', '目录未给出逐段位置。', 'official', []]
        ] }
    }
  },
  {
    id: 'suzhoujie', name: '苏州街站', short: '苏州街', lines: ['10号线', '16号线'], area: '海淀区 · 苏州街周边',
    summary: '10号线与16号线车站。公开目录显示两条线路均有不同的出入口坡道/直梯信息。',
    sources: ['szj10', 'szj16', 'szjLayout', 'bjAccessible'], facts: ['10号线：A口通道列有直梯和坡道', '16号线：A口联络通道、F口列有坡道及地面直梯'], conflict: '',
    lineData: {
      '10号线': { source: 'szj10', agency: '北京地铁', exits: ['A口', 'B口', 'C口', 'D口'],
        facilities: [
          ['sz10-lift-out', 'A口通道直梯', 'A口通道内', '出入口直梯', '↕', '官方页面列出A口通道内出入口直梯。', 'official', ['A口', 'A口（10号线）']],
          ['sz10-lift-in', '西厅—站台直梯', '西厅至站台中部', '站内直梯', '↕', '官方页面列有西厅—站台中部直梯。', 'official', ['站厅', '站台']],
          ['sz10-ramp', 'A口坡道', 'A口', '坡道', '⌁', '官方页面列出A口坡道。', 'official', ['A口', 'A口（10号线）']],
          ['sz10-toilet', '无障碍卫生间', 'A口直梯处、西厅（A口、D口）直梯处、站台中部直梯处', '无障碍卫生间', '♧', '官方页面列出无障碍卫生间位置。', 'official', []],
          ['sz10-blind', '盲道', '官方页面标注“有”', '盲道', '⠿', '目录未给出逐段位置。', 'official', []],
          ['sz10-help', '召援设备', 'A口直梯内、站台中部直梯内', '召援设备', '◉', '官方页面列出召援设备位置。', 'official', []]
        ] },
      '16号线': { source: 'szj16', agency: '京港地铁', exits: ['A口联络通道', 'F口', 'G口'],
        facilities: [
          ['sz16-lift-in', '南、北站厅至站台直梯', '北站厅/北站台、南站厅/南站台', '站内直梯', '↕', '官方页面列出南、北站厅至对应站台的直梯。', 'official', ['站厅', '站台']],
          ['sz16-lift-ground', 'A口联络通道、F口直梯', '站厅至地面', '出入口直梯', '↕', '官方页面列出A口联络通道、F口的站厅至地面直梯。', 'official', ['A口联络通道（16号线）', 'F口']],
          ['sz16-ramp', 'A口联络通道、F口坡道', 'A口联络通道、F口', '坡道', '⌁', '官方页面列出A口联络通道及F口坡道。', 'official', ['A口联络通道（16号线）', 'F口']],
          ['sz16-toilet', '无障碍卫生间', '往宛平城方向车头一侧', '无障碍卫生间', '♧', '官方页面列出无障碍卫生间位置。', 'official', []],
          ['sz16-help', '紧急呼叫设备', '直梯内外、南北站厅、站台及卫生间附近', '召援设备', '◉', '运营方网页列出多处设备位置；逐点定位待现场采集。', 'official', []]
        ] }
    }
  },
  {
    id: 'haidianhuangzhuang', name: '海淀黄庄站', short: '海淀黄庄', lines: ['4号线', '10号线'], area: '海淀区 · 海淀黄庄周边',
    summary: '4号线与10号线换乘站。两个运营方页面按线路分别提供设施目录，缺失字段不等于现场没有该设施。',
    sources: ['hdhz4', 'hdhz10', 'hdhzLayout', 'distances', 'distances10', 'bjAccessible'], facts: ['4号线：官方页面列出南北站台至南北站厅直梯', '10号线：官方页面列出A2口、C1口坡道及无障碍卫生间'], conflict: '10号线页面未列出站内直梯位置；本原型将此记为“未在该页面列出”，不据此判断现场没有。',
    lineData: {
      '4号线': { source: 'hdhz4', agency: '京港地铁', exits: ['A口', 'B口', 'C口', 'D口'],
        facilities: [
          ['hdhz4-lift-in', '南北站台至站厅直梯', '南北站台—南北站厅', '站内直梯', '↕', '京港地铁页面列出南北站台至南北站厅直梯；具体出口衔接待核验。', 'official', ['站厅', '站台']],
          ['hdhz4-toilet', '无障碍卫生间', '往安河桥北方向车头一侧', '无障碍卫生间', '♧', '官方页面列出无障碍卫生间所在车头方向。', 'official', []],
          ['hdhz4-help', '紧急呼叫设备', '站台南北端、站台至站厅直梯内、综合控制室外、B口外', '召援设备', '◉', '官方页面列出设备位置。', 'official', ['B口']],
          ['hdhz4-service', '乘客服务中心', '南厅（C、D口）、北厅（A、B口）', '服务设施', '⌂', '官方页面列出乘客服务中心所在站厅；柜台低位交互情况待核实。', 'official', []]
        ] },
      '10号线': { source: 'hdhz10', agency: '北京地铁', exits: ['A2口', 'C1口', 'A1口', 'B口', 'C2口', 'D口'],
        facilities: [
          ['hdhz10-ramp', 'A2、C1口坡道', 'A2口、C1口', '坡道', '⌁', '官方页面列出A2口、C1口坡道。', 'official', ['A2口', 'C1口']],
          ['hdhz10-toilet', '无障碍卫生间', '往苏州街方向车头一侧', '无障碍卫生间', '♧', '官方页面列出无障碍卫生间所在车头方向。', 'official', []],
          ['hdhz10-blind', '盲道', '官方页面标注“有”', '盲道', '⠿', '目录未给出逐段位置。', 'official', []],
          ['hdhz10-help', '召援设备', 'A2口、C1口直梯内', '召援设备', '◉', '官方页面列出召援设备位置。', 'official', ['A2口', 'C1口']]
        ] }
    }
  }
];

// 空间模型是基于公开设施文字信息的非比例示意图；点位相对位置不代表实测坐标。
// 只有运营方明确列出的楼层连接绘制为实线，未核实的通道关系以虚线表示。
const INDOOR_MODEL_DATA = {
  ruc: {
    '4号线': {
      summary: '参照你上传的立体图，将4号线画成南北向青绿色站台，并补入北厅、南厅、A1/A2/B/C/D出口组和红圈标出的六组梯道。图中没有可核对的比例尺，出口位置和楼层高度按示意处理。',
      route: '模型显示4号线站台—站厅直梯及B口通道直梯（运营方目录有记录）。从其他出口到站厅、站厅间的具体无障碍走向需要现场确认。',
      floors: [
        {id:'ground', label:'地面 / 出入口', level:'G', y:30, nodes:[
          {id:'ruc4-a1', label:'A1 / A2 口', detail:'参考图位置；相对坐标待测', x:250, kind:'unknown'},
          {id:'ruc4-b', label:'B 口', detail:'通道直梯 + 外侧坡道', x:470, kind:'lift'},
          {id:'ruc4-cd', label:'C / D 口', detail:'参考图位置；相对坐标待测', x:700, kind:'unknown'}
        ]},
        {id:'concourse', label:'4号线站厅', level:'站厅', y:185, nodes:[
          {id:'ruc4-north-hall', label:'北厅', detail:'A1 / A2 / B 侧', x:300, kind:'hall'},
          {id:'ruc4-south-hall', label:'南厅', detail:'C / D 侧', x:660, kind:'hall'}
        ]},
        {id:'platform', label:'4号线站台', level:'站台', y:340, nodes:[
          {id:'ruc4-platform', label:'南北向站台', detail:'站台—站厅直梯有目录记录', x:480, kind:'platform'}
        ]}
      ],
      links:[
        {from:'ruc4-a1',to:'ruc4-north-hall',kind:'unknown',badge:'待现场核实'},
        {from:'ruc4-b',to:'ruc4-north-hall',kind:'listed',badge:'目录列明'},
        {from:'ruc4-cd',to:'ruc4-south-hall',kind:'unknown',badge:'待现场核实'},
        {from:'ruc4-north-hall',to:'ruc4-platform',kind:'listed',badge:'目录列明'},
        {from:'ruc4-south-hall',to:'ruc4-platform',kind:'listed',badge:'目录列明'}
      ]
    },
    '12号线': {
      summary: '参照上传图将12号线画成东西向橙色站台，与4号线交叉；加入东西分离站厅、E/F出口以及红圈标出的六组梯道。具体平面尺寸与标高未提供。',
      route: '北京地铁目录列有E、F口坡道、F口出入口直梯及站内直梯（包括1号换乘、南厅西部、北厅西部）。站内各梯的上下层端点、厅台连续路线尚需现场核实。',
      gaps:[{between:'concourse',and:'platform',label:'12号线各站内直梯的具体端点和连续通行路线待核实'}],
      floors: [
        {id:'ground', label:'地面 / 出入口', level:'G', y:30, nodes:[
          {id:'ruc12-e', label:'E 口', detail:'坡道；口内路线待核', x:320, kind:'ramp'},
          {id:'ruc12-f', label:'F 口', detail:'坡道 + 出入口直梯', x:650, kind:'lift'}
        ]},
        {id:'concourse', label:'12号线站厅', level:'站厅', y:185, nodes:[
          {id:'ruc12-west', label:'西厅', detail:'厅内直梯位置待测', x:300, kind:'hall'},
          {id:'ruc12-east', label:'东厅 / 换乘区', detail:'1号换乘直梯端点待核', x:660, kind:'hall'}
        ]},
        {id:'platform', label:'12号线站台', level:'站台', y:340, nodes:[
          {id:'ruc12-platform', label:'东西向站台', detail:'厅台连接路线待核', x:480, kind:'unknown'}
        ]}
      ],
      links:[
        {from:'ruc12-e',to:'ruc12-west',kind:'unknown',badge:'通道待核'},
        {from:'ruc12-f',to:'ruc12-east',kind:'listed',badge:'直梯有记录'},
        {from:'ruc12-west',to:'ruc12-platform',kind:'unknown',badge:'端点待核'},
        {from:'ruc12-east',to:'ruc12-platform',kind:'unknown',badge:'端点待核'}
      ]
    }
  },
  suzhoujie: {
    '10号线': {
      summary: '站层结构资料显示：10号线沿海淀南路东西向布置，B1为西、东分离站厅，B2为两座侧式站台；16号线南北向下穿，站台更深。',
      route: '模型同时显示10号线与16号线。10号线西厅至站台中部直梯有运营方目录支持；两线换乘通道位置按立体图和站层文字关系概略表示。',
      floors: [
        {id:'ground', label:'地面 / 出入口', level:'G', y:30, nodes:[
          {id:'sz10-a', label:'A 口', detail:'坡道', x:300, kind:'ramp'},
          {id:'sz10-a-lift', label:'A 口通道', detail:'出入口直梯', x:500, kind:'lift'}
        ]},
        {id:'concourse', label:'站厅层', level:'站厅', y:185, nodes:[
          {id:'sz10-west', label:'西厅', detail:'A 口、D 口', x:300, kind:'hall'},
          {id:'sz10-east', label:'东厅', detail:'B 口、C 口', x:680, kind:'hall'},
          {id:'sz10-platform-lift', label:'站厅—站台', detail:'中部直梯', x:500, kind:'lift'}
        ]},
        {id:'platform', label:'10 号线站台', level:'站台', y:340, nodes:[
          {id:'sz10-platform', label:'站台中部', detail:'对应站内直梯', x:500, kind:'platform'}
        ]}
      ],
      links:[
        {from:'sz10-a-lift',to:'sz10-west',kind:'unknown',badge:'待核'},
        {from:'sz10-west',to:'sz10-platform-lift',kind:'unknown',badge:'待核'},
        {from:'sz10-platform-lift',to:'sz10-platform',kind:'listed',badge:'官网列明'}
      ]
    },
    '16号线': {
      summary: '站层结构资料显示：16号线为南北向分离站厅、岛式站台，位于10号线下方；运营方列出A联络通道/F口地面直梯及南北厅台直梯。',
      route: '模型同时显示10号线与16号线。16号线厅台直梯和地面直梯有运营方目录支持；A/F分别对应哪一站厅、换乘通道精确走向仍待核。',
      gaps:[{between:'ground',and:'concourse',label:'A / F 直梯分别对应哪个站厅：官网未说明'}],
      floors: [
        {id:'ground', label:'地面 / 出入口', level:'G', y:30, nodes:[
          {id:'sz16-a', label:'A 口联络通道', detail:'直梯 + 坡道', x:300, kind:'lift'},
          {id:'sz16-f', label:'F 口', detail:'直梯 + 坡道', x:660, kind:'lift'}
        ]},
        {id:'concourse', label:'站厅层', level:'站厅', y:185, nodes:[
          {id:'sz16-north-hall', label:'北站厅', detail:'A/F 对应关系待查', x:300, kind:'hall'},
          {id:'sz16-south-hall', label:'南站厅', detail:'A/F 对应关系待查', x:660, kind:'hall'}
        ]},
        {id:'platform', label:'16 号线站台', level:'站台', y:340, nodes:[
          {id:'sz16-north-platform', label:'北站台', detail:'北站厅—站台直梯', x:300, kind:'platform'},
          {id:'sz16-south-platform', label:'南站台', detail:'南站厅—站台直梯', x:660, kind:'platform'}
        ]}
      ],
      links:[
        {from:'sz16-north-hall',to:'sz16-north-platform',kind:'listed',badge:'官网列明'},
        {from:'sz16-south-hall',to:'sz16-south-platform',kind:'listed',badge:'官网列明'}
      ]
    }
  },
  haidianhuangzhuang: {
    '4号线': {
      summary: '站层结构资料显示：4号线沿中关村大街南北向，B2为岛式站台；B1设分离的南北站厅，并与东西向10号线侧式站台交叉。',
      route: '模型同时显示4号线、10号线以及两线换乘通道。4号线南北站台至对应站厅直梯有京港地铁目录支持；通道轴线和站口衔接为示意。',
      floors: [
        {id:'ground', label:'地面 / 出入口', level:'G', y:30, nodes:[
          {id:'hd4-north-entry', label:'A / B 出口区', detail:'无障碍接入待核', x:300, kind:'unknown'},
          {id:'hd4-south-entry', label:'C / D 出口区', detail:'无障碍接入待核', x:660, kind:'unknown'}
        ]},
        {id:'concourse', label:'站厅层', level:'站厅', y:185, nodes:[
          {id:'hd4-north-hall', label:'北站厅', detail:'A / B 侧', x:300, kind:'hall'},
          {id:'hd4-south-hall', label:'南站厅', detail:'C / D 侧', x:660, kind:'hall'}
        ]},
        {id:'platform', label:'4 号线站台', level:'站台', y:340, nodes:[
          {id:'hd4-north-platform', label:'北站台', detail:'北厅—站台直梯', x:300, kind:'platform'},
          {id:'hd4-south-platform', label:'南站台', detail:'南厅—站台直梯', x:660, kind:'platform'}
        ]}
      ],
      links:[
        {from:'hd4-north-entry',to:'hd4-north-hall',kind:'unknown',badge:'待核'},
        {from:'hd4-south-entry',to:'hd4-south-hall',kind:'unknown',badge:'待核'},
        {from:'hd4-north-hall',to:'hd4-north-platform',kind:'listed',badge:'官网列明'},
        {from:'hd4-south-hall',to:'hd4-south-platform',kind:'listed',badge:'官网列明'}
      ]
    },
    '10号线': {
      summary: '站层结构资料显示：10号线沿海淀南路、知春路东西向布置，B1为侧式站台，B2设东西分离站厅；与南北向4号线形成十字交叉。',
      route: '模型显示两线交叉关系。北京地铁列出A2、C1出入口直梯/坡道线索；10号线站厅至站台的无障碍连接未在当前官方设施页明确列出。',
      gaps:[{between:'concourse',and:'platform',label:'10 号线站厅—站台的无障碍连接尚未核实'}],
      floors: [
        {id:'ground', label:'地面 / 出入口', level:'G', y:30, nodes:[
          {id:'hd10-a2', label:'A2 口', detail:'坡道（官网列出）', x:320, kind:'ramp'},
          {id:'hd10-c1', label:'C1 口', detail:'坡道（官网列出）', x:640, kind:'ramp'}
        ]},
        {id:'concourse', label:'站厅层', level:'站厅', y:185, nodes:[
          {id:'hd10-west', label:'西厅', detail:'A1 / A2 口侧', x:320, kind:'hall'},
          {id:'hd10-east', label:'东厅', detail:'C1 口侧', x:640, kind:'hall'}
        ]},
        {id:'platform', label:'10 号线站台', level:'站台', y:340, nodes:[
          {id:'hd10-platform', label:'站台区域', detail:'厅台无障碍连接待核', x:480, kind:'unknown'}
        ]}
      ],
      links:[
        {from:'hd10-a2',to:'hd10-west',kind:'unknown',badge:'待核'},
        {from:'hd10-c1',to:'hd10-east',kind:'unknown',badge:'待核'}
      ]
    }
  }
};

const STORAGE_KEY = 'tongxinglian-demo-v1';
const DEFAULT_SIM = {
  'ruc4-lift-in': 'available', 'ruc4-lift-out': 'available', 'ruc4-ramp': 'available',
  'ruc12-lift-out': 'unknown', 'ruc12-lift-in': 'available', 'ruc12-ramp': 'available', 'ruc12-toilet': 'unknown',
  'sz10-lift-out': 'available', 'sz10-lift-in': 'available', 'sz10-ramp': 'blocked', 'sz10-toilet': 'unknown',
  'sz16-lift-in': 'available', 'sz16-lift-ground': 'available', 'sz16-ramp': 'available',
  'hdhz4-lift-in': 'available', 'hdhz10-ramp': 'available', 'hdhz10-toilet': 'unknown'
};
const STATUS = {
  available: { label: '演示可用', cls: 'good' }, blocked: { label: '演示被占', cls: 'issue' },
  fault: { label: '演示故障', cls: 'issue' }, unknown: { label: '状态待核实', cls: '' }
};
let appState = readState();
let activeDirectoryStation = STATIONS[0].id;
let activeDirectoryLine = STATIONS[0].lines[0];
let selectedPhoto = '';
let routeOrigin = { kind: 'address', text: '', position: null };
let amapReady = false;
let amapMap = null;
let walkingPlanner = null;
let originAutoComplete = null;
let originSuggestionItems = [];
let originSuggestionTimer = null;
let originSuggestionRequest = 0;
let activeRouteRequest = 0;
let entranceLookup = new Map();
let indoorJourney = null;
const geocodeCache = new Map();
let toastTimer;

function readState() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { reports: Array.isArray(value.reports) ? value.reports : [], overrides: value.overrides && typeof value.overrides === 'object' ? value.overrides : {} };
  } catch { return { reports: [], overrides: {} }; }
}
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(appState)); return true; } catch { return false; } }
function escapeHtml(value='') { return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function getStation(id) { return STATIONS.find(station => station.id === id) || STATIONS[0]; }
function getLine(station, lineName) { return station.lineData[lineName] || station.lineData[station.lines[0]]; }
function lineFacilities(station, lineName) { return getLine(station, lineName).facilities.map(rowToFacility); }
function allFacilities(stationId=activeDirectoryStation) { const station=getStation(stationId); return [...station.lines.flatMap(line => lineFacilities(station,line)),...(station.observations||[])]; }
function rowToFacility(row) { return {id:row[0],name:row[1],location:row[2],type:row[3],icon:row[4],detail:row[5],origin:row[6],entries:row[7]||[],line:findFacilityLine(row[0]),stationId:findFacilityStation(row[0])}; }
function findFacilityStation(facilityId) { return STATIONS.find(s => s.lines.some(line => s.lineData[line].facilities.some(row => row[0]===facilityId)))?.id || ''; }
function findFacilityLine(facilityId) { const s=STATIONS.find(st => st.lines.some(line => st.lineData[line].facilities.some(row => row[0]===facilityId))); return s?.lines.find(line => s.lineData[line].facilities.some(row => row[0]===facilityId)) || ''; }
function getFacility(id) { for (const station of STATIONS) { const f=allFacilities(station.id).find(item=>item.id===id); if(f)return f; } return null; }
function getDemoStatus(id) { return appState.overrides[id] || DEFAULT_SIM[id] || 'unknown'; }
function saveDemoStatus(id, status) { appState.overrides[id]=status; saveState(); }
function currentSource(facility) { if(facility.origin==='report')return SOURCES.project; const station=getStation(facility.stationId); return SOURCES[station.lineData[facility.line].source]; }
function populateSelect(select, values, selected) { if(!select)return; select.innerHTML=values.map(value=>{const item=typeof value==='string'?{value,label:value}:value; return `<option value="${escapeHtml(item.value)}" ${item.value===selected?'selected':''}>${escapeHtml(item.label)}</option>`;}).join(''); }
function showToast(message) { const el=document.getElementById('toast'); el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2800); }
function formatDate(value) { const d=new Date(value); return Number.isNaN(d.getTime())?'时间未知':new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(d).replace(/\//g,'-'); }
function navigate(page) {
  const target=document.getElementById(`page-${page}`); if(!target)return;
  document.querySelectorAll('.page').forEach(section=>section.classList.toggle('active',section===target));
  document.querySelectorAll('.nav-item').forEach(button=>{
    const active=button.dataset.page===page;
    button.classList.toggle('active',active);
    if(active)button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  const titles={home:'出行首页',stations:'车站与设施',report:'问题上报',mine:'我的记录',admin:'主创审核',sources:'资料来源'};
  document.getElementById('currentSection').textContent=titles[page]||'出行首页';
  window.scrollTo({top:0,behavior:'smooth'});
  if(page==='mine')renderMine(); if(page==='admin')renderAdmin(); if(page==='sources')renderSources();
  SharedReports.visit(page);
}
function lineOptionValues(station) { return station.lines.map(line=>({value:line,label:`${line} · ${station.lineData[line].agency}`})); }
function setLineSelect(stationId, selectId, selected) { const station=getStation(stationId); const select=document.getElementById(selectId); populateSelect(select,lineOptionValues(station),selected||station.lines[0]); }
function initSelects() {
  const stationOptions=STATIONS.map(s=>({value:s.id,label:s.name}));
  populateSelect(document.getElementById('routeStation'),stationOptions,'ruc');
  populateSelect(document.getElementById('directoryStation'),stationOptions,'ruc');
  populateSelect(document.getElementById('reportStation'),stationOptions,'ruc');
  setLineSelect('ruc','reportLine','4号线');
  updateReportFacilities();
}
function updateReportFacilities() {
  const station=getStation(document.getElementById('reportStation').value); const lineName=document.getElementById('reportLine').value; const facilities=[...lineFacilities(station,lineName),...(station.observations||[])];
  populateSelect(document.getElementById('reportFacility'),facilities.map(f=>({value:f.id,label:`${f.name} · ${f.location}`})),facilities[0]?.id);
}
function renderStationMini() {
  document.getElementById('stationMiniGrid').innerHTML=STATIONS.map((station,i)=>`<article class="station-mini" data-open-station="${station.id}" tabindex="0" role="button" aria-label="查看${station.name}资料"><span class="mini-number">0${i+1}</span><h3>${station.name}</h3><p>${escapeHtml(station.area)}</p><div class="mini-lines">${station.lines.map(line=>`<span class="line-pill">${line}</span>`).join('')}</div><span class="mini-arrow" aria-hidden="true">↗</span></article>`).join('');
}
function openDirectoryStation(stationId) {
  activeDirectoryStation=stationId; const station=getStation(stationId); activeDirectoryLine=station.lines[0];
  document.getElementById('directoryStation').value=stationId; renderDirectory(); navigate('stations');
}
function renderDirectory() {
  const station=getStation(activeDirectoryStation); const line=getLine(station,activeDirectoryLine);
  document.getElementById('lineTabs').innerHTML=station.lines.map(name=>`<button role="tab" aria-selected="${name===activeDirectoryLine}" class="line-tab ${name===activeDirectoryLine?'active':''}" data-line="${escapeHtml(name)}">${name}</button>`).join('');
  const conflict=station.conflict?`<p class="profile-warning">⚑ ${escapeHtml(station.conflict)}</p>`:'';
  document.getElementById('stationProfile').innerHTML=`<div class="station-profile"><div><h2>${escapeHtml(station.name)}</h2><p>${escapeHtml(station.area)} · ${escapeHtml(line.agency)}公开目录</p><p class="profile-summary">${escapeHtml(station.summary)}</p>${conflict}</div><div class="station-profile-right">${station.lines.map(v=>`<span class="line-pill">${v}</span>`).join('')}<div class="station-stat"><strong>${line.facilities.length}</strong><span>条设施记录</span></div></div></div>`;
  const search=document.getElementById('facilitySearch').value.trim().toLowerCase(); const facilities=lineFacilities(station,activeDirectoryLine).filter(f=>`${f.name}${f.location}${f.type}${f.detail}`.toLowerCase().includes(search));
  document.getElementById('facilityGrid').innerHTML=facilities.length?facilities.map(f=>facilityCard(f)).join(''):`<div class="empty-state"><span class="empty-icon">⌕</span><strong>没有找到匹配的设施</strong><p>换个关键词试试。</p></div>`;
  const observations=(station.observations||[]).filter(f=>`${f.name}${f.location}${f.type}${f.detail}`.toLowerCase().includes(search));
  document.getElementById('observationGrid').innerHTML=observations.length?observations.map(f=>facilityCard(f)).join(''):`<div class="empty-state"><span class="empty-icon">＋</span><strong>该站暂无项目现场观察记录</strong><p>团队完成现场采集后，可在此补充并注明时间与位置。</p></div>`;
}
function renderIndoorModel(stationId, lineName, entrance = null) {
  if(window.indoor3DController) { window.indoor3DController.destroy(); window.indoor3DController=null; }
  if(window.hdz3DController) window.hdz3DController.destroy();
  if(window.ruc3DController) window.ruc3DController.destroy();
  if(window.szj3DController) window.szj3DController.destroy();
  const section=document.getElementById('indoorModelSection');
  const station=getStation(stationId);
  const model=INDOOR_MODEL_DATA[station.id]?.[lineName];
  if(!model){section.hidden=true;return;}
  section.hidden=false;
  section.querySelector('.indoor-model-layout').classList.toggle('has-hdz-model',station.id==='haidianhuangzhuang');
  section.querySelector('.indoor-model-layout').classList.toggle('has-ruc-model',station.id==='ruc');
  section.querySelector('.indoor-model-layout').classList.toggle('has-szj-model',station.id==='suzhoujie');
  const lineData=getLine(station,lineName); const source=SOURCES[lineData.source];
  document.getElementById('indoorModelTitle').textContent=`${station.name} · ${lineName} 站内通行链示意`;
  document.getElementById('indoorModelIntro').textContent=model.summary;
  document.getElementById('indoorModelRoute').innerHTML=`<strong>路线草案</strong><p>${escapeHtml(model.route)}</p>`;
  const modelLegend=document.querySelector('.model-legend');
  if(modelLegend){
    const lineColors=station.id==='ruc'?'<span><i class="legend-swatch" style="background:#078f89"></i>4号线付费区</span><span><i class="legend-swatch" style="background:#d47b12"></i>12号线付费区</span><span><i class="legend-swatch" style="background:#e9b55d"></i>站厅 / 非付费区</span>':'';
    modelLegend.innerHTML=`<strong>图例</strong>${lineColors}<span><i class="legend-line listed"></i>官网目录有记录的设施连接</span><span><i class="legend-line unknown"></i>位置或走向待现场核实</span>`;
  }
  const layoutSource=station.id==='suzhoujie'?SOURCES.szj16:station.id==='haidianhuangzhuang'?SOURCES.hdhzLayout:null;
  const modelBoundary=station.id==='ruc'?'本模型按你上传的立体图重建颜色、交叉方向、出口分组和主要连接构件；真实尺寸、标高、通道曲线、设施精确落点和遮挡关系无法由单张透视图确认，均属示意。不能用于现场导航。':'线路方向、站厅/站台形式及层级按站点词条和运营方立体图整理；通道曲线、局部轮廓、相对间距与节点坐标仍为示意，未做现场测绘，不能用于现场导航。';
  document.getElementById('indoorModelDataNote').innerHTML=`<strong>模型边界</strong><p>${modelBoundary}</p>`;
  const layoutCredit=layoutSource?.url?`<a href="${layoutSource.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(layoutSource.title)} ↗</a>`:station.id==='ruc'?'用户上传的站内立体示意图（仅作形态参照）':'词条资料';
  document.getElementById('indoorModelSource').innerHTML=`设施资料：${source?.url?`<a href="${source.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} ↗</a>`:escapeHtml(source?.title||'运营方公开信息')}<br>结构参照：${layoutCredit}`;

  if(station.id==='ruc') {
    document.getElementById('indoorModelTitle').textContent='人民大学站 · 4 / 12号线站内通行链示意';
    document.getElementById('indoorModelIntro').textContent='依据你提供的立体参考图重建 4 号线与 12 号线的交叉站台、站厅、出口、梯道和直梯示意。';
    document.getElementById('indoorModelRoute').innerHTML='<strong>路线草案</strong><p>可选择 B 口至 4 号线、F 口至 12 号线的电梯示意链。入口与站台之间的连续连接需现场核实。</p>';
    document.getElementById('indoorModelDataNote').innerHTML='<strong>模型边界</strong><p>参考图为变形立体示意。模型尺寸、标高、梯门及通道位置均未测绘，不能作为现场导航。</p>';
    if(modelLegend) modelLegend.innerHTML='<strong>资料说明</strong><span>青绿 · 4号线</span><span>橙色 · 12号线</span><span>电梯位置与连线待现场核实</span>';
  }
  if(station.id==='suzhoujie') {
    document.getElementById('indoorModelTitle').textContent='苏州街站 · 10 / 16号线站内通行链示意';
    document.getElementById('indoorModelIntro').textContent='参考运营方立体图及设施目录重建东西向10号线侧式站台、南北向16号线岛式站台、分离站厅和梯道。';
    document.getElementById('indoorModelRoute').innerHTML='<strong>路线草案</strong><p>可选择站口与目标站台查看电梯或楼梯示意链。10号线两侧站台方向、A口联络通道及换乘路径仍需现场核实。</p>';
    document.getElementById('indoorModelDataNote').innerHTML='<strong>模型边界</strong><p>尺寸、标高、梯门落点、站台方向和通道走向均为示意。设施目录支持部分电梯的存在及服务区域。模型不能用于现场导航。</p>';
    if(modelLegend)modelLegend.innerHTML='<strong>图例</strong><span><i class="legend-swatch" style="background:#49b9eb"></i>10号线</span><span><i class="legend-swatch" style="background:#a1dc37"></i>16号线</span><span><i class="legend-swatch" style="background:#f3d54e"></i>非付费区</span><span><i class="legend-swatch" style="background:#65a8bc"></i>电梯</span>';
  }
  if(station.id==='haidianhuangzhuang') {
    document.getElementById('indoorModelIntro').textContent='使用项目交付的海淀黄庄站三维模型，同时显示4号线、10号线、站厅、夹层和梯道。切换线路标签可查看对应设施目录。';
    document.getElementById('indoorModelRoute').innerHTML='<strong>路线草案</strong><p>下方可选择起终点查看节点连线。普通示意可能经过楼梯；无台阶路线须逐段核验后才能生成。</p>';
    document.getElementById('indoorModelDataNote').innerHTML='<strong>模型边界</strong><p>模型按导视图示意比例制作，节点坐标不是现场测绘结果。楼梯、电梯和设施的实时状态未知；不可用于现场导航。</p>';
    document.getElementById('indoorModelSource').innerHTML='设施目录：' + (source && source.url ? '<a href="' + source.url + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.title) + ' ↗</a>' : '运营方公开信息') + '<br>结构参照：项目交付的 GLB 和节点数据';
    if(modelLegend) modelLegend.innerHTML='<strong>图例</strong><span><i class="legend-swatch" style="background:#2388b3"></i>站台 / 换乘平台</span><span><i class="legend-swatch" style="background:#c8d94b"></i>付费区</span><span><i class="legend-swatch" style="background:#efbd41"></i>非付费区</span><span><i class="legend-swatch" style="background:#8a6b2a"></i>楼梯</span>';
  }
  const points=new Map();
  const floors=model.floors.map(floor=>{
    const y=floor.y;
    const plane=`<g class="model-floor-plane"><polygon points="125,${y} 785,${y} 835,${y+34} 175,${y+34}"/><path d="M175 ${y+34}H835V${y+46}H175Z"/></g><text class="model-level" x="24" y="${y+25}">${escapeHtml(floor.level)}</text><text class="model-floor-name" x="24" y="${y+47}">${escapeHtml(floor.label)}</text>`;
    floor.nodes.forEach(node=>points.set(node.id,{x:node.x,y:y+28}));
    return plane;
  }).join('');
  const links=(model.links||[]).map(link=>{
    const from=points.get(link.from); const to=points.get(link.to); if(!from||!to)return '';
    const downward=to.y>from.y; const startY=from.y+(downward?24:-24); const endY=to.y+(downward?-24:24); const midY=(startY+endY)/2;
    const path=`M${from.x} ${startY} C${from.x} ${midY},${to.x} ${midY},${to.x} ${endY}`;
    const badge=escapeHtml(link.badge||(link.kind==='listed'?'官网列明':'待核'));
    return `<path class="model-connector ${link.kind==='listed'?'is-listed':'is-unknown'}" d="${path}" marker-end="url(#modelArrow${link.kind==='listed'?'Listed':'Unknown'})"/><g class="model-connector-badge ${link.kind==='listed'?'is-listed':'is-unknown'}" transform="translate(${(from.x+to.x)/2},${midY})"><rect x="-31" y="-10" width="62" height="20" rx="9"/><text y="4">${badge}</text></g>`;
  }).join('');
  const gaps=(model.gaps||[]).map(gap=>{
    const first=model.floors.find(floor=>floor.id===gap.between); const second=model.floors.find(floor=>floor.id===gap.and); if(!first||!second)return '';
    const y=(first.y+second.y)/2+22; const label=escapeHtml(gap.label);
    return `<g class="model-gap-badge" transform="translate(450,${y})"><rect x="-180" y="-12" width="360" height="24" rx="11"/><text y="4">${label}</text></g>`;
  }).join('');
  const nodes=model.floors.flatMap(floor=>floor.nodes.map(node=>{
    const x=node.x; const y=floor.y+4; const kind=['lift','ramp','platform','hall'].includes(node.kind)?node.kind:'unknown';
    return `<g class="model-node node-${kind}" transform="translate(${x},${y})"><rect x="-68" y="0" width="136" height="48" rx="9"/><circle cx="-51" cy="24" r="4"/><text class="model-node-label" x="4" y="19"><tspan x="4">${escapeHtml(node.label)}</tspan><tspan class="model-node-detail" x="4" dy="15">${escapeHtml(node.detail)}</tspan></text></g>`;
  })).join('');
  const svg=`<svg class="indoor-station-svg" viewBox="0 0 900 455" role="img" aria-label="${escapeHtml(station.name)} ${escapeHtml(lineName)}非比例站内空间示意图"><defs><marker id="modelArrowListed" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker><marker id="modelArrowUnknown" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker></defs>${floors}${links}${gaps}${nodes}</svg>`;
  const mapImages={ruc:'assets/renmin-station-reference.png',suzhoujie:'assets/suzhoujie-station-3d.jpg',haidianhuangzhuang:'assets/haidianhuangzhuang-station-3d.jpg'};
  const mapImage=mapImages[station.id];
  const mapCaption=station.id==='ruc'?'你上传的人民大学站4/12号线立体示意图 · 用作模型外观和相对布局参照。':'项目组提供的站内立体图 · 图中的“您在此”是原图标记，不代表实时定位。';
  const viewer=`<section class="indoor-3d-viewer" aria-label="可交互站内三维结构模型"><div class="indoor-3d-toolbar"><div><strong>可交互 3D 结构模型</strong><span>${station.id==='ruc'?'拖动旋转 · 滚轮或双指缩放 · 按参考图保留双线路颜色':'拖动旋转 · 滚轮或双指缩放 · 当前线路高亮'}</span></div><div class="indoor-3d-controls"><button type="button" data-zoom="out" aria-label="缩小模型">−</button><button type="button" data-zoom="in" aria-label="放大模型">＋</button><button type="button" data-zoom="reset">复位</button></div></div><canvas class="indoor-3d-canvas" tabindex="0" aria-label="${escapeHtml(station.name)}双线路三维结构示意，可拖动旋转和缩放"></canvas><div class="indoor-3d-caption">${station.id==='ruc'?'模型可旋转和缩放；尺寸、楼层标高、通道曲线和出口位置依据单张参考图作示意重建，尚未测绘，不能作为现场导航依据。':'模型可旋转和缩放；空间结构与设施连接依据公开资料概略表达，未完成现场测绘，不能作为现场导航依据。'}</div></section>`;
  const mapMarkup=mapImage?`<details class="station-model-detail"><summary>对照上传的站内立体参考图</summary><figure class="station-model-figure"><a class="station-model-image-link" href="${mapImage}" target="_blank" rel="noopener noreferrer" aria-label="在新标签页查看${escapeHtml(station.name)}站内立体图原图"><img class="station-model-image" src="${mapImage}" alt="${escapeHtml(station.name)}站内立体空间图，包含站台、站厅、出入口、换乘通道和设施图例" loading="lazy"></a><figcaption>${escapeHtml(mapCaption)} <span>横向滑动查看 · 点击打开原图 ↗</span></figcaption></figure></details>`:'';
  const graphMarkup=`<details class="station-model-detail"><summary>查看楼层连接草图</summary><div class="indoor-graph-title"><strong>楼层连接关系草图</strong><span>示意位置，不按比例</span></div><div class="indoor-graph-scroll">${svg}</div></details>`;
  const visual=document.getElementById('indoorModelVisual');
  if(station.id==='ruc') {
    visual.innerHTML='';
    if(window.mountRucModel) {
      const controller=window.mountRucModel(visual);
      if(entrance)controller.setEntrance(entrance);
    }
    visual.insertAdjacentHTML('beforeend',mapMarkup);
  } else if(station.id==='suzhoujie') {
    visual.innerHTML='';
    if(window.mountSuzhouModel) {
      const controller=window.mountSuzhouModel(visual);
      if(entrance)controller.setEntrance(entrance,lineName);
    }
    visual.insertAdjacentHTML('beforeend',mapMarkup);
  } else if(station.id==='haidianhuangzhuang') {
    visual.innerHTML='';
    if(window.mountHdzModel) {
      const controller=window.mountHdzModel(visual);
      if(entrance)controller.setEntrance(entrance);
    }
    visual.insertAdjacentHTML('beforeend',mapMarkup);
  } else {
    visual.innerHTML=viewer+mapMarkup+graphMarkup;
    if(window.mountIndoor3D)window.mountIndoor3D(visual,station.id,lineName);
    renderSchematicRoute(visual,model,station.id,lineName,entrance);
  }
}
function showIndoorJourney(stationId, lineName, entrance = null, scroll = false) {
  const station=getStation(stationId), line=station.lines.includes(lineName)?lineName:station.lines[0];
  indoorJourney={stationId:station.id,line,entrance,entryLine:entrance?line:null};
  const picker=document.getElementById('indoorLine');
  populateSelect(picker,station.lines,line);
  renderIndoorModel(station.id,line,entrance);
  if(scroll)document.getElementById('indoorModelSection').scrollIntoView({behavior:'smooth',block:'start'});
}
function resetJourney() {
  ++activeRouteRequest;
  document.getElementById('navigationMap').hidden=true;
  document.getElementById('indoorModelSection').hidden=true;
  if(window.indoor3DController){window.indoor3DController.destroy();window.indoor3DController=null;}
  if(window.hdz3DController)window.hdz3DController.destroy();
  if(window.ruc3DController)window.ruc3DController.destroy();
  if(window.szj3DController)window.szj3DController.destroy();
  document.getElementById('indoorModelVisual').replaceChildren();
  indoorJourney=null;
}
function entranceToken(value) {
  return String(value||'').normalize('NFKC').toUpperCase().replace(/\s/g,'').match(/^([A-Z]\d*)口/)?.[1]||'';
}
function renderSchematicRoute(visual, model, stationId, lineName, entrance) {
  const nodes=model.floors.flatMap(floor=>floor.nodes.map(node=>({...node,floor:floor.label})));
  const byId=new Map(nodes.map(node=>[node.id,node]));
  const panel=document.createElement('section');
  panel.className='schematic-route';
  panel.innerHTML='<strong>站内通行链</strong><p class="schematic-match" role="status"></p><div class="schematic-fields"><label>起点<select data-schematic-from></select></label><label>终点<select data-schematic-to></select></label></div><div class="schematic-result" role="status" aria-live="polite"></div>';
  visual.appendChild(panel);
  const from=panel.querySelector('[data-schematic-from]'), to=panel.querySelector('[data-schematic-to]');
  const notice=panel.querySelector('.schematic-match'), result=panel.querySelector('.schematic-result');
  const options=nodes.map(node=>({value:node.id,label:`${node.floor} · ${node.label}`}));
  populateSelect(from,[{value:'',label:'请选择核对后的起点'},...options],'');
  populateSelect(to,options,nodes.find(node=>node.kind==='platform')?.id||nodes[nodes.length-1]?.id);
  const token=entranceToken(entrance);
  const matches=token?nodes.filter(node=>node.floor.includes('地面')).filter(node=>
    (node.label.normalize('NFKC').toUpperCase().match(/[A-Z]\d*/g)||[]).includes(token)):[];
  if(matches.length===1) {
    from.value=matches[0].id;
    notice.textContent=`已按名称匹配 ${entrance}，可更改起点。站口与站内连接仍需现场核实。`;
  } else {
    notice.textContent=entrance?`${entrance} 暂无唯一对应节点，请核对并手动选择起点。`:'请选择站内起点和终点。';
  }
  function plan() {
    const start=from.value, end=to.value;
    if(!start||!end||start===end){result.textContent='请选择不同的起点和终点。';return;}
    const queue=[[start]], seen=new Set([start]); let path=null;
    while(queue.length){
      const current=queue.shift(), last=current[current.length-1];
      if(last===end){path=current;break;}
      for(const link of model.links||[]){
        const next=link.from===last?link.to:link.to===last?link.from:null;
        if(next&&byId.has(next)&&!seen.has(next)){seen.add(next);queue.push([...current,next]);}
      }
    }
    result.replaceChildren();
    if(!path){result.textContent='现有资料没有完整连接记录。请调整起终点，或补充现场通道数据。';return;}
    const note=document.createElement('p');note.textContent='以下为资料中的示意连接，具体走向和无台阶条件仍需现场核实。';
    const list=document.createElement('ol');
    path.forEach(id=>{const li=document.createElement('li');const node=byId.get(id);li.textContent=`${node.floor} · ${node.label}`;list.appendChild(li);});
    result.append(note,list);
  }
  from.addEventListener('change',()=>{notice.textContent='已手动更改起点。请核对其与实际站口的连接。';plan();});
  to.addEventListener('change',plan);
  plan();
}
function facilityCard(facility) {
  const status=STATUS[getDemoStatus(facility.id)]; const originLabel=facility.origin==='official'?'运营方目录':'项目现场观察'; const originClass=facility.origin==='official'?'official':'report';
  return `<article class="facility-card" tabindex="0" role="button" data-facility="${facility.id}" aria-label="查看${escapeHtml(facility.name)}详情"><span class="facility-icon">${facility.icon}</span><div class="facility-card-copy"><div class="facility-title-row"><h3>${escapeHtml(facility.name)}</h3><span class="facility-status ${status.cls}">${status.label}</span></div><p class="facility-location">${escapeHtml(facility.location)}</p><div class="facility-tags"><span class="data-tag ${originClass}">${originLabel}</span><span class="data-tag">${escapeHtml(facility.type)}</span><span class="data-tag demo">状态仅为演示</span></div></div></article>`;
}
function renderSources() {
  document.getElementById('sourceStationList').innerHTML=STATIONS.map(station=>`<article class="source-station-card"><h3>${escapeHtml(station.name)} · ${station.lines.join(' / ')}</h3><p>${escapeHtml(station.area)}。当前按线路分别展示目录，设施是否形成连续可达路线需现场核验。</p><div class="source-links">${station.sources.map(key=>`<a href="${SOURCES[key].url}" target="_blank" rel="noopener noreferrer">${escapeHtml(SOURCES[key].title)} ↗</a>`).join('')}</div></article>`).join('');
}
function entranceCandidates(stationId) {
  const station=getStation(stationId); const groups=new Map();
  for(const lineName of station.lines){
    for(const facility of lineFacilities(station,lineName).filter(item=>item.type==='坡道'||item.type==='出入口直梯')){
      for(const rawEntry of facility.entries){
        const entry=rawEntry.replace(/（.*?）/g,'').trim(); const id=`${station.id}:${lineName}:${entry}`;
        if(!groups.has(id))groups.set(id,{id,stationId:station.id,stationName:station.name,line:lineName,entry,facilities:[],query:`北京${station.name}${entry}`});
        groups.get(id).facilities.push(facility);
      }
    }
  }
  return [...groups.values()].map(item=>{
    const types=[...new Set(item.facilities.map(f=>f.type))]; const states=item.facilities.map(f=>getDemoStatus(f.id));
    item.features=types; item.demoIssue=states.some(s=>s==='blocked'||s==='fault'); item.status=states.includes('available')?'演示可用':states.includes('unknown')?'状态待核实':item.demoIssue?'演示异常':'状态待核实';
    item.source=SOURCES[station.lineData[item.line].source]; return item;
  });
}
function renderEntranceOptions() {
  const origin=document.getElementById('originInput').value.trim();
  if(routeOrigin.kind!=='current'&&!origin){showToast('先输入出发地，或点“使用当前位置”');document.getElementById('originInput').focus();return;}
  if(routeOrigin.kind!=='current' && !(routeOrigin.kind==='poi' && routeOrigin.text===origin)){routeOrigin={kind:'address',text:origin,position:null};}
  resetJourney();
  const station=getStation(document.getElementById('routeStation').value); const mobility=document.querySelector('input[name="mobility"]:checked').value; const candidates=entranceCandidates(station.id); entranceLookup=new Map(candidates.map(item=>[item.id,item]));
  const mode=mobility==='wheelchair'?'轮椅':mobility==='stroller'?'婴儿车':'缓步出行'; const result=document.getElementById('routeResult');
  if(!candidates.length){result.innerHTML=`<div class="result-banner warn"><span class="result-symbol">?</span><div><strong>${escapeHtml(station.name)}暂时没有可直接推荐的站口</strong><p>已查到部分站内设施，但官方目录没有列出可定位的地面无障碍入口。不能据此判断车站不可达；需要现场补充出口坡道/直梯信息。</p></div></div>`;return;}
  result.innerHTML=`<div class="result-banner"><span class="result-symbol">${candidates.length}</span><div><strong>为${escapeHtml(mode)}找到 ${candidates.length} 个入口候选</strong><p>这些站口有运营方记录的坡道或出入口直梯；地图服务将尝试匹配具体站口并规划步行路线，匹配点仍需现场核对。</p></div></div><div class="entrance-list">${candidates.map(item=>`<article class="entrance-card"><div class="entrance-icon">⌖</div><div class="entrance-copy"><div class="entrance-title"><h3>${escapeHtml(item.stationName)} · ${escapeHtml(item.entry)}</h3><span class="line-pill">${escapeHtml(item.line)}</span></div><p>${item.features.map(feature=>`<span class="data-tag">${escapeHtml(feature)}</span>`).join('')} <span class="facility-status ${item.demoIssue?'issue':item.status==='演示可用'?'good':''}">${escapeHtml(item.status)}（演示）</span></p><small>地图搜索目标：${escapeHtml(item.query)} · 精确站口位置待核实</small></div><button class="btn btn-primary entrance-nav" type="button" data-navigate-entry="${escapeHtml(item.id)}">导航到此站口 <span>→</span></button></article>`).join('')}</div><p class="route-source">设施依据：${candidates.map(item=>`<a href="${item.source.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.source.title)} ↗</a>`).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}。状态仅为演示，不代表实时情况。</p>`;
  result.querySelectorAll('[data-navigate-entry]').forEach(button=>{
    const link=document.createElement('button');
    link.type='button'; link.className='hdz-entry-link'; link.dataset.indoorEntry=button.dataset.navigateEntry;
    link.textContent='查看此站口的站内通行链 →';
    button.closest('.entrance-card').querySelector('.entrance-copy').appendChild(link);
  });
  result.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function setMapStatus(text,ready=false) { const status=document.getElementById('mapConnectionStatus'); status.textContent=text; status.classList.toggle('map-ready',ready); }
function loadAmapSdk() {
  const config=window.MAP_CONFIG||{};
  if(!config.key){setMapStatus('待配置高德地图 Key');return;}
  if(config.serviceHost)window._AMapSecurityConfig={serviceHost:config.serviceHost};
  else if(config.securityJsCode)window._AMapSecurityConfig={securityJsCode:config.securityJsCode};
  const script=document.createElement('script'); script.src=`https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(config.key)}&plugin=AMap.AutoComplete,AMap.Geocoder,AMap.Geolocation,AMap.Walking`; script.async=true;
  script.onload=()=>{amapReady=true;setMapStatus('高德步行规划已连接',true);initOriginAutocomplete();}; script.onerror=()=>{setMapStatus('高德地图加载失败');showToast('检查 Key、安全密钥和域名设置');}; document.head.appendChild(script);
}
function withTimeout(promise, milliseconds, message) {
  let timer;
  return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),milliseconds);})]).finally(()=>clearTimeout(timer));
}
function asCoordinates(location) {
  if(!location)return null;
  if(Array.isArray(location)&&location.length>=2)return [Number(location[0]),Number(location[1])];
  if(typeof location==='string'){const values=location.split(',').map(Number);return values.length>=2&&values.every(Number.isFinite)?values:null;}
  if(typeof location.getLng==='function'&&typeof location.getLat==='function')return [location.getLng(),location.getLat()];
  if(Number.isFinite(Number(location.lng))&&Number.isFinite(Number(location.lat)))return [Number(location.lng),Number(location.lat)];
  return null;
}
function initOriginAutocomplete() {
  if(!amapReady||originAutoComplete)return;
  AMap.plugin('AMap.AutoComplete',()=>{originAutoComplete=new AMap.AutoComplete({city:'北京'});});
}
function hideOriginSuggestions() { const box=document.getElementById('originSuggestions');box.hidden=true;box.innerHTML='';originSuggestionItems=[]; }
function queueOriginSuggestions(query) {
  clearTimeout(originSuggestionTimer); const input=query.trim(); const box=document.getElementById('originSuggestions'); const hint=document.getElementById('originHint'); const request=++originSuggestionRequest;
  originSuggestionItems=[];
  if(input.length<2||!amapReady){hideOriginSuggestions();return;}
  box.hidden=false;box.innerHTML='<div class="origin-searching">正在查找附近地点…</div>';hint.textContent='正在搜索北京地点建议；选择后会直接使用匹配坐标。';
  originSuggestionTimer=setTimeout(async()=>{
    try{
      const result=await withTimeout(new Promise((resolve,reject)=>{AMap.plugin('AMap.AutoComplete',()=>{if(!originAutoComplete)originAutoComplete=new AMap.AutoComplete({city:'北京'});originAutoComplete.search(input,(status,data)=>{if(status==='complete')resolve(data);else reject(new Error('地点建议暂不可用'));});});}),5500,'地点建议超时。可继续输入完整地址后尝试规划。');
      if(request!==originSuggestionRequest)return;
      originSuggestionItems=(result?.tips||[]).filter(item=>item&&item.name).slice(0,7);
      if(!originSuggestionItems.length){box.innerHTML='<div class="origin-suggestion-empty">没有找到匹配地点。可补充区域/门牌号，或直接使用当前位置。</div>';hint.textContent='没有地点建议；自由输入地址仍可尝试规划。';return;}
      box.innerHTML=originSuggestionItems.map((item,index)=>`<button class="origin-suggestion" type="button" role="option" aria-selected="false" data-origin-suggestion="${index}"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.district||item.address||'北京')}</small></button>`).join('');
      hint.textContent='请选择列表中的地点；也可以不选，直接用输入内容匹配。';
    }catch(error){if(request!==originSuggestionRequest)return;box.innerHTML=`<div class="origin-suggestion-empty">${escapeHtml(error.message)}<br>也可以继续用完整地址规划。</div>`;hint.textContent='地点建议没有及时返回；完整地址仍可继续尝试。';}
  },250);
}
function selectOriginSuggestion(index) {
  const item=originSuggestionItems[index];if(!item)return;
  const coords=asCoordinates(item.location);const name=item.name||'';const district=item.district||item.address||'';const value=district&&!name.includes(district)?`${name}，${district}`:name;
  routeOrigin={kind:coords?'poi':'address',text:value,position:coords};document.getElementById('originInput').value=value;
  document.getElementById('originHint').textContent=coords?'已选择地图地点，后续直接使用这个坐标。':'已选择地图地点，路线规划时还会匹配地址。';hideOriginSuggestions();
}
async function useCurrentLocation() {
  if(!amapReady){showToast('先配置高德地图 Key，才能获取当前位置并规划路线');return;}
  const button=document.getElementById('useLocation');const original=button.innerHTML;button.disabled=true;button.textContent='正在定位…';document.getElementById('originHint').textContent='正在获取当前位置，通常需要几秒；也可以直接输入地点。';
  try{
    const result=await withTimeout(new Promise((resolve,reject)=>{AMap.plugin('AMap.Geolocation',()=>{const geolocation=new AMap.Geolocation({enableHighAccuracy:true,timeout:10000,maximumAge:30000,needAddress:true,convert:true});geolocation.getCurrentPosition((status,data)=>status==='complete'&&data.position?resolve(data):reject(new Error('定位没有成功。请检查浏览器定位权限，或直接输入地点。')));});}),12000,'定位超过 12 秒。请直接输入出发地点继续。');
    const coords=asCoordinates(result.position);if(!coords)throw new Error('定位结果中没有坐标，请直接输入出发地点。');routeOrigin={kind:'current',text:'当前位置',position:coords};document.getElementById('originInput').value='当前位置';document.getElementById('originHint').textContent='已获取当前位置；重新点击可更新。';hideOriginSuggestions();showToast('已获取当前位置');
  }catch(error){document.getElementById('originHint').textContent=error.message;showToast(error.message);}
  finally{button.disabled=false;button.innerHTML=original;}
}
function geocodePlace(query) {
  const cacheKey=query.trim();
  if(geocodeCache.has(cacheKey))return Promise.resolve(geocodeCache.get(cacheKey));
  return withTimeout(new Promise((resolve,reject)=>{
    AMap.plugin('AMap.Geocoder',()=>{const geocoder=new AMap.Geocoder({city:'010'});geocoder.getLocation(query,(status,result)=>{
      if(status==='complete'&&result.info==='OK'&&result.geocodes?.length){const g=result.geocodes[0];const match={position:g.location,matched:g.formattedAddress||g.addressComponent?.building||query};geocodeCache.set(cacheKey,match);resolve(match);}
      else reject(new Error(`地图没有找到“${query}”，请从地点建议中选择或补充更完整地址。`));
    });});
  }),6000,`匹配“${query}”超过 6 秒。请换成地点建议，或补充更完整地址。`);
}
async function navigateToEntrance(entranceId) {
  const entrance=entranceLookup.get(entranceId); if(!entrance)return;
  showIndoorJourney(entrance.stationId,entrance.line,entrance.entry);
  if(!amapReady){showToast('地图暂未连接，已展示站内示意。');document.getElementById('indoorModelSection').scrollIntoView({behavior:'smooth'});return;}
  const originText=document.getElementById('originInput').value.trim();
  if(routeOrigin.kind!=='current'&&!originText){showToast('请先输入出发地或获取当前位置');return;}
  const request=++activeRouteRequest;
  const button=[...document.querySelectorAll('[data-navigate-entry]')].find(item=>item.dataset.navigateEntry===entranceId);
  const buttonText=button?.innerHTML;
  if(button){button.dataset.routeRequest=String(request);button.disabled=true;button.textContent='正在规划…';}
  const mapPanel=document.getElementById('navigationMap');mapPanel.hidden=false;document.getElementById('navigationTitle').textContent=`${entrance.stationName} ${entrance.entry} 步行路线`;document.getElementById('navigationSummary').textContent='正在匹配出发地和站口位置…';document.getElementById('walkingPanel').innerHTML='<p class="map-loading">正在规划步行路线…</p>';mapPanel.scrollIntoView({behavior:'smooth',block:'start'});
  try{
    const originPromise=routeOrigin.position&&(routeOrigin.kind==='current'||routeOrigin.kind==='poi')
      ?Promise.resolve({position:routeOrigin.position,matched:routeOrigin.kind==='current'?'当前位置':originText})
      :geocodePlace(originText);
    const [origin,target]=await Promise.all([originPromise,geocodePlace(entrance.query)]);
    if(request!==activeRouteRequest)return;
    const mapEl=document.getElementById('routeMap');
    if(!amapMap)amapMap=new AMap.Map(mapEl,{zoom:13,resizeEnable:true});else{amapMap.clearMap();}
    if(walkingPlanner)walkingPlanner.clear();walkingPlanner=new AMap.Walking({map:amapMap,panel:document.getElementById('walkingPanel'),autoFitView:true});
    document.getElementById('navigationSummary').textContent=`${origin.matched} → 地图匹配：${target.matched}`;
    const route=await withTimeout(new Promise((resolve,reject)=>{
      walkingPlanner.search(origin.position,target.position,(status,result)=>{
        if(request!==activeRouteRequest)return;
        if(status==='complete'&&result?.routes?.length)resolve(result.routes[0]);
        else reject(new Error('地图没有算出这段步行路线。请换一个地点建议，或稍后重试。'));
      });
    }),12000,'路线规划超过 12 秒。请稍后重试，或换一个出发地点。');
    if(request!==activeRouteRequest)return;
    if(route){const km=(Number(route.distance||0)/1000).toFixed(1);const mins=Math.max(1,Math.round(Number(route.time||0)/60));document.getElementById('navigationTitle').textContent=`步行约 ${km} 公里 · ${mins} 分钟`;document.getElementById('navigationSummary').textContent=`${origin.matched} → ${target.matched}`;}
  }catch(error){
    if(request===activeRouteRequest){document.getElementById('navigationSummary').textContent=error.message;document.getElementById('walkingPanel').innerHTML=`<p class="map-error">${escapeHtml(error.message)}<br>你可以从地点建议中重新选择，或检查出发地是否足够具体。</p>`;showToast(error.message);}
  }finally{
    if(button&&button.dataset.routeRequest===String(request)){button.disabled=false;button.innerHTML=buttonText||'重新规划 →';}
  }
}
function facilityDialog(facilityId) {
  const f=getFacility(facilityId); if(!f)return; const status=STATUS[getDemoStatus(f.id)]; const source=currentSource(f); const dialog=document.getElementById('facilityDialog');
  const sourceMarkup=source.url?`运营方来源：<a href="${source.url}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)} ↗</a>`:`来源：${escapeHtml(source.title)}`;
  document.getElementById('facilityDialogContent').innerHTML=`<div class="dialog-head"><span class="facility-icon">${f.icon}</span><div><h2>${escapeHtml(f.name)}</h2><p>${escapeHtml(getStation(f.stationId).name)} · ${escapeHtml(f.line)} · ${escapeHtml(f.type)}</p></div></div><div class="dialog-meta"><span class="data-tag ${f.origin==='official'?'official':'report'}">${f.origin==='official'?'运营方公开目录':'项目现场观察'}</span><span class="facility-status ${status.cls}">${status.label}</span><span class="data-tag demo">运行状态未接入</span></div><div class="dialog-section"><h3>公开位置描述</h3><p>${escapeHtml(f.location)}</p></div><div class="dialog-section"><h3>信息说明</h3><p>${escapeHtml(f.detail)}</p></div><p class="dialog-note">演示状态只用于试验路线规则与审核流程，不代表现场实况。${sourceMarkup}</p>`;
  dialog.showModal();
}
function reportStatusLabel(status) { return status==='verified'?'已核实':status==='rejected'?'已排除':'待审核'; }
function reportStatusClass(status) { return status==='verified'?'verified':status==='rejected'?'rejected':'pending'; }
function reportCard(report,admin=false) {
  const station=getStation(report.stationId);
  const facility=getFacility(report.facilityId);
  const description=report.description?escapeHtml(report.description):'未填写补充描述';
  const photo=report.photo?'<span>含照片</span>':'';
  const author=admin?'<span>上报账号：'+escapeHtml(report.username||'未知账号')+'</span>':'';
  const base='<div class="report-row-icon">'+(report.issue==='被占用'?'▧':report.issue==='损坏'?'⚒':'⌖')+'</div>'+
    '<div class="report-row-main"><h3>'+escapeHtml(station.name)+' · '+escapeHtml(facility?.name||'设施待核对')+' · '+escapeHtml(report.issue)+'</h3>'+
    '<p>'+description+'</p><div class="report-meta">'+author+'<span>'+escapeHtml(report.line)+'</span><span>'+formatDate(report.createdAt)+'</span>'+photo+'</div></div>'+
    '<span class="status-badge '+reportStatusClass(report.status)+'">'+reportStatusLabel(report.status)+'</span>';
  const image=report.photo?'<details class="shared-photo"><summary>查看现场照片</summary><img class="admin-photo" src="'+escapeHtml(report.photo)+'" alt="上报现场照片"></details>':'';
  if(!admin)return '<article class="report-row shared-report-row">'+base+image+'</article>';
  const id=escapeHtml(report.id);
  const actions=report.status==='pending'
    ? '<button class="small-action approve" data-report-action="verify" data-report-id="'+id+'">标记已核实</button><button class="small-action reject" data-report-action="reject" data-report-id="'+id+'">标记已排除</button>'
    : '<button class="small-action" data-report-action="pending" data-report-id="'+id+'">恢复待审核</button>';
  return '<article class="admin-report"><div class="admin-report-head">'+base+'</div>'+image+'<div class="admin-report-actions">'+actions+'</div></article>';
}
function renderMine() {
  const state=SharedReports.state;
  const summary=state.mineSummary;
  document.getElementById('myTotal').textContent=state.mineTotal;
  document.getElementById('myPending').textContent=summary.pending||0;
  document.getElementById('myVerified').textContent=summary.verified||0;
  document.getElementById('myPoints').textContent=state.mineTotal*2+(summary.verified||0)*3;
  const list=document.getElementById('myReports');
  list.innerHTML=state.mineError?'<p class="shared-error">'+escapeHtml(state.mineError)+'</p>'
    : state.mineLoading&&!state.mine.length?'<p class="shared-empty">正在加载记录…</p>'
    : state.mine.length?state.mine.map(r=>reportCard(r)).join('')
    : '<div class="empty-state"><span class="empty-icon">＋</span><strong>这里还没有上报记录</strong><p>发现现场问题后，可以提交一条上报。</p><button class="btn btn-primary" data-page="report">新建一条上报 →</button></div>';
  const more=document.getElementById('mineMore'); more.hidden=state.mineNext===null; more.disabled=state.mineLoading;
  const legacy=document.getElementById('legacySection');
  const oldReports=state.mode==='offline'?appState.reports:[];
  legacy.hidden=!oldReports.length;
  document.getElementById('legacyReports').innerHTML=oldReports.map(report=>{
    const photo=typeof report.photo==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(report.photo)?report.photo:'';
    return reportCard({...report,photo});
  }).join('');
}
function renderAdmin() {
  const state=SharedReports.state;
  const summary=state.adminSummary;
  document.getElementById('adminSummary').innerHTML=
    '<div class="stat-card"><span>待审核</span><strong>'+(summary.pending||0)+'</strong><small>等待主创处理</small></div>'+
    '<div class="stat-card"><span>已核实</span><strong>'+(summary.verified||0)+'</strong><small>已确认的上报</small></div>'+
    '<div class="stat-card"><span>已排除</span><strong>'+(summary.rejected||0)+'</strong><small>已排除的上报</small></div>';
  const list=document.getElementById('adminReports');
  list.innerHTML=state.adminError?'<p class="shared-error">'+escapeHtml(state.adminError)+'</p>'
    : state.adminLoading&&!state.admin.length?'<p class="shared-empty">正在加载上报…</p>'
    : state.admin.length?state.admin.map(r=>reportCard(r,true)).join('')
    : '<div class="empty-state"><span class="empty-icon">✓</span><strong>暂时没有符合条件的上报</strong><p>普通账号提交后会显示在这里。</p></div>';
  const more=document.getElementById('adminMore'); more.hidden=state.adminNext===null; more.disabled=state.adminLoading;
}
let reviewBusy=false;
async function updateReportStatus(reportId, nextStatus) {
  if(reviewBusy)return;
  reviewBusy=true;
  try {
    await SharedReports.review(reportId,nextStatus);
    showToast(nextStatus==='verified'?'已标记为已核实':nextStatus==='rejected'?'已标记为已排除':'已恢复待审核');
  } catch(error) { showToast(error.message); }
  finally { reviewBusy=false; }
}
async function resizeImage(file) {
  if(file.size>8*1024*1024)throw new Error('照片不能超过8MB');
  if(!file.type.startsWith('image/'))throw new Error('请选择图片文件');
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('读取照片失败'));reader.readAsDataURL(file);});
  const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('无法读取这张照片'));img.src=data;});
  const scale=Math.min(1,1100/Math.max(image.width,image.height)); const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height); return canvas.toDataURL('image/jpeg',.72);
}
let photoRequest=0;
let photoPreparing=false;
function clearPhoto() {
  photoRequest++; photoPreparing=false; selectedPhoto='';
  document.getElementById('reportPhoto').value='';
  const img=document.getElementById('photoPreview'); img.src=''; img.hidden=true;
  document.querySelector('.upload-box').classList.remove('has-photo');
  document.getElementById('removePhoto').hidden=true;
}
function installEvents() {
  document.addEventListener('click',event=>{
    const pageButton=event.target.closest('[data-page]'); if(pageButton){navigate(pageButton.dataset.page);return;}
    const nav=event.target.closest('[data-nav]'); if(nav){event.preventDefault();navigate(nav.dataset.nav);return;}
    const closeNotice=event.target.closest('.notice-close'); if(closeNotice){closeNotice.closest('.notice-strip').remove();return;}
    const scroll=event.target.closest('[data-scroll]'); if(scroll){document.getElementById(scroll.dataset.scroll).scrollIntoView({behavior:'smooth'});return;}
    const stationCard=event.target.closest('[data-open-station]'); if(stationCard){openDirectoryStation(stationCard.dataset.openStation);return;}
    const tab=event.target.closest('[data-line]'); if(tab){activeDirectoryLine=tab.dataset.line;document.getElementById('facilitySearch').value='';renderDirectory();return;}
    const facility=event.target.closest('[data-facility]'); if(facility){facilityDialog(facility.dataset.facility);return;}
    const originSuggestion=event.target.closest('[data-origin-suggestion]'); if(originSuggestion){selectOriginSuggestion(Number(originSuggestion.dataset.originSuggestion));return;}
    const indoorEntry=event.target.closest('[data-indoor-entry]'); if(indoorEntry){
      const entry=entranceLookup.get(indoorEntry.dataset.indoorEntry);
      if(entry)showIndoorJourney(entry.stationId,entry.line,entry.entry,true);
      return;
    }
    const routeEntry=event.target.closest('[data-navigate-entry]'); if(routeEntry){navigateToEntrance(routeEntry.dataset.navigateEntry);return;}
    const reportAction=event.target.closest('[data-report-action]'); if(reportAction){updateReportStatus(reportAction.dataset.reportId,reportAction.dataset.reportAction==='verify'?'verified':reportAction.dataset.reportAction==='reject'?'rejected':'pending');}
  });
  document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-open-station],[data-facility]')){event.preventDefault();event.target.click();}});
  document.getElementById('directoryStation').addEventListener('change',event=>{activeDirectoryStation=event.target.value;activeDirectoryLine=getStation(activeDirectoryStation).lines[0];document.getElementById('facilitySearch').value='';renderDirectory();});
  document.getElementById('facilitySearch').addEventListener('input',renderDirectory);
  const clearRouteChoices=()=>{resetJourney();document.getElementById('routeResult').replaceChildren();};
  document.getElementById('routeStation').addEventListener('change',clearRouteChoices);
  document.querySelectorAll('input[name="mobility"]').forEach(input=>input.addEventListener('change',clearRouteChoices));
  document.getElementById('previewIndoor').addEventListener('click',()=>{
    const station=getStation(document.getElementById('routeStation').value);
    showIndoorJourney(station.id,station.lines[0],null,true);
  });
  document.getElementById('indoorLine').addEventListener('change',event=>{
    if(!indoorJourney)return;
    const line=event.target.value; indoorJourney.line=line;
    renderIndoorModel(indoorJourney.stationId,line,line===indoorJourney.entryLine?indoorJourney.entrance:null);
  });
  document.getElementById('returnToPlanner').addEventListener('click',()=>{
    clearRouteChoices();
    navigate('home');
    document.getElementById('routePlanner').scrollIntoView({behavior:'smooth',block:'start'});
  });
  document.getElementById('findEntrances').addEventListener('click',renderEntranceOptions);
  document.getElementById('originInput').addEventListener('input',event=>{if(!document.getElementById('navigationMap').hidden||indoorJourney)clearRouteChoices();routeOrigin={kind:'address',text:event.target.value,position:null};document.getElementById('originHint').textContent='输入后可选地点建议；也可以直接使用完整地址。';queueOriginSuggestions(event.target.value);});
  document.getElementById('originInput').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();if(!document.getElementById('originSuggestions').hidden&&originSuggestionItems.length)selectOriginSuggestion(0);else renderEntranceOptions();}else if(event.key==='Escape'){hideOriginSuggestions();}});
  document.getElementById('useLocation').addEventListener('click',useCurrentLocation);
  document.getElementById('closeNavigation').addEventListener('click',()=>{document.getElementById('navigationMap').hidden=true;});
  document.getElementById('reportStation').addEventListener('change',event=>{setLineSelect(event.target.value,'reportLine');updateReportFacilities();});
  document.getElementById('reportLine').addEventListener('change',updateReportFacilities);
  document.getElementById('adminFilter').addEventListener('change',()=>SharedReports.load('admin'));
  document.getElementById('reportDescription').addEventListener('input',event=>{document.getElementById('charCount').textContent=event.target.value.length;});
  document.getElementById('reportPhoto').addEventListener('change',async event=>{
    const file=event.target.files?.[0]; if(!file)return;
    const request=++photoRequest; photoPreparing=true; selectedPhoto='';
    const img=document.getElementById('photoPreview'); img.hidden=true;
    document.querySelector('.upload-box').classList.remove('has-photo');
    try {
      const photo=await resizeImage(file); if(request!==photoRequest)return;
      selectedPhoto=photo; img.src=photo; img.hidden=false;
      document.querySelector('.upload-box').classList.add('has-photo');
      document.getElementById('removePhoto').hidden=false;
    } catch(error) {
      if(request===photoRequest){clearPhoto();showToast(error.message||'照片处理失败');}
    } finally { if(request===photoRequest)photoPreparing=false; }
  });
  document.getElementById('removePhoto').addEventListener('click',clearPhoto);
  document.getElementById('reportForm').addEventListener('submit',async event=>{
    event.preventDefault();
    if(photoPreparing){showToast('照片正在处理，请稍后提交');return;}
    const form=event.currentTarget;
    const submit=form.querySelector('[type="submit"]');
    const stationId=document.getElementById('reportStation').value;
    const line=document.getElementById('reportLine').value;
    const facilityId=document.getElementById('reportFacility').value;
    const selectedFacility=getFacility(facilityId);
    const report={stationId,line:selectedFacility?.line==='现场观察'?'现场观察/待核实':line,facilityId,
      issue:document.querySelector('input[name="issue"]:checked').value,
      description:document.getElementById('reportDescription').value.trim(),photo:selectedPhoto};
    submit.disabled=true;
    try {
      if(!await SharedReports.submitReport(report))return;
      form.reset(); document.getElementById('charCount').textContent='0'; clearPhoto();
      setLineSelect('ruc','reportLine','4号线'); updateReportFacilities();
      navigate('mine'); showToast('上报已提交，等待主创审核');
    } catch(error) { showToast(error.message); }
    finally { submit.disabled=false; }
  });
  document.querySelector('.dialog-close').addEventListener('click',()=>document.getElementById('facilityDialog').close());
  document.getElementById('facilityDialog').addEventListener('click',event=>{if(event.target===event.currentTarget)event.currentTarget.close();});
}
function init() {
  initSelects();renderStationMini();renderDirectory();renderSources();installEvents();loadAmapSdk();
  window.addEventListener('shared-reports-change',event=>{
    if(event.detail==='session') { SharedReports.updateNotices(); renderMine(); renderAdmin(); }
    if(event.detail==='mine')renderMine();
    if(event.detail==='admin')renderAdmin();
  });
  SharedReports.init();
}
document.addEventListener('DOMContentLoaded',init);
