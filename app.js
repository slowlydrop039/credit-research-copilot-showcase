const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const pageNames = {
  projects: '研究项目',
  inbox: '风险收件箱',
  profile: '主体信用画像',
  watch: '持续关注',
  reports: '信用报告与简评',
};

function showPage(name) {
  if (!pageNames[name]) return;
  $$('.page').forEach(page => page.classList.remove('active'));
  $(`#page-${name}`).classList.add('active');
  $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === name));
  $('#pageTitle').textContent = pageNames[name];
  history.replaceState(null, '', `#${name}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$$('.nav-link').forEach(link => link.addEventListener('click', () => showPage(link.dataset.page)));
$$('[data-page-jump]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.pageJump)));
const hashPage = location.hash.slice(1);
if (pageNames[hashPage]) showPage(hashPage);

function toast(message) {
  const toastNode = $('#toast');
  $('p', toastNode).textContent = message;
  toastNode.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toastNode.classList.remove('show'), 2400);
}

const profileData = {
  shuanghui: {
    mark: '双', code: '000895.SZ · 屠宰及肉制品', name: '双汇发展',
    summary: '盈利韧性较强，流动性和现金流质量是当前主要约束。', total: 67, label: '中等偏弱', trend: '稳定 →', color: 'red',
    scores: [['盈利能力',82],['杠杆水平',66],['现金流',58],['流动性',42],['经营稳定',74],['外部支持',35]],
    shape: '160,48 238,105 217,174 160,226 85,190 87,112',
    factors: [
      ['盈利能力','较强','2026Q1 净利润同比增长 13.42%，主营盈利保持韧性。','green-bg'],
      ['流动性','承压','现金短债覆盖率仅 0.42x，是当前最主要约束。','coral-bg'],
      ['现金流质量','关注','经营现金流/净利润为 0.77x，自由现金流近似值为负。','amber'],
      ['行业风险','关注','行业供给偏充足，原料成本与产品价格变化并存。','amber'],
      ['外部支持','信息不足','缺少可执行的外部支持能力与意愿证据。','']
    ],
    metrics: [['营业收入','145.98 亿元','同比 +2.12%'],['净利润','13.06 亿元','同比 +13.42%'],['经营现金流','10.03 亿元','同比 +20.04%'],['现金短债覆盖','0.42x','低于 1.0x']]
  },
  vanke: {
    mark: '万', code: '000002.SZ · 房地产开发', name: '万科企业',
    summary: '销售回款与内生现金流承压，股东支持是重要缓释因素。', total: 54, label: '重点关注', trend: '趋弱 ↓', color: 'blue',
    scores: [['盈利能力',38],['杠杆水平',45],['现金流',32],['流动性',28],['经营稳定',42],['外部支持',78]],
    shape: '160,105 210,122 192,169 160,191 112,176 62,101',
    factors: [
      ['流动性','承压','经营现金流偏弱，短期债务覆盖仍需外部融资支持。','coral-bg'],
      ['外部支持','较强','第一大股东多次提供资金支持，具有短期缓释作用。','green-bg'],
      ['销售与回款','偏弱','销售下滑制约内生现金生成和债务偿还能力。','coral-bg'],
      ['融资能力','分化','公开市场融资和银行授信可获得性需持续核实。','amber'],
      ['资产受限','关注','新增融资附带抵质押安排，可能压缩资产处置空间。','amber']
    ],
    metrics: [['股东借款','28 亿元','专项偿还公开债务'],['事件影响','短期正面','近期兑付压力缓释'],['主体趋势','仍偏负面','内生现金流未改善'],['待核实事项','4 项','现金、到期债务与授信']]
  }
};

function renderProfile(key) {
  const data = profileData[key];
  $('#profileMark').textContent = data.mark;
  $('#profileMark').className = `company-mark ${data.color} large`;
  $('#profileCode').textContent = data.code;
  $('#profileName').textContent = data.name;
  $('#profileSummary').textContent = data.summary;
  $('#totalScore').textContent = data.total;
  $('#scoreLabel').textContent = data.label;
  $('#profileTrend').textContent = data.trend;
  $('#radarShape').setAttribute('points', data.shape);
  $('#scoreList').innerHTML = data.scores.map(([name, score]) => `<div class="score-item"><span>${name}</span><i><em style="width:${score}%"></em></i><b>${score}</b></div>`).join('');
  $('#factorList').innerHTML = data.factors.map(([name, status, text, style]) => `<div class="factor-item" data-detail="factor"><div><b>${name}</b><em class="${style}">${status}</em></div><p>${text}</p></div>`).join('');
  $('#profileMetrics').innerHTML = data.metrics.map(([name, value, note]) => `<article class="metric-card clickable" data-detail="metric"><span>${name}</span><strong>${value}</strong><small>${note}</small></article>`).join('');
  $$('.issuer-tabs button').forEach(button => button.classList.toggle('active', button.dataset.issuer === key));
  bindDetailButtons();
}

$$('.issuer-tabs button').forEach(button => button.addEventListener('click', () => renderProfile(button.dataset.issuer)));
renderProfile('shuanghui');

$$('[data-project]').forEach(card => card.addEventListener('click', () => {
  const key = card.dataset.project;
  if (profileData[key]) {
    renderProfile(key);
    $('#searchModal').classList.remove('show');
    showPage('profile');
    toast(`已打开${profileData[key].name}信用画像`);
  }
}));

$$('[data-risk-filter]').forEach(button => button.addEventListener('click', () => {
  $$('[data-risk-filter]').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.riskFilter;
  $$('.risk-card').forEach(card => card.classList.toggle('filter-hidden', filter !== 'all' && card.dataset.priority !== filter));
}));

const drawerData = {
  'vanke-loan': ['EVENT CROSS-CHECK','股东借款能否改变流动性承压判断？','新增 28 亿元借款缓释近期公开债务兑付压力，但并未解决内生现金流偏弱与持续融资依赖。','借款金额|28 亿元,资金用途|偿还公开债务,事件影响|短期正面,主体趋势|仍偏负面','需要核实非受限现金、未来 12 个月债务到期、授信条件和股东后续支持持续性。'],
  'shuanghui-liquidity': ['FINANCIAL RISK','现金覆盖下降，财务弹性正在收窄','2026Q1 货币资金 56.97 亿元，可识别短期有息债务 135.41 亿元，现金短债覆盖率降至 0.42x。','货币资金|56.97 亿元,短期债务|135.41 亿元,现金覆盖|0.42x,风险方向|增强','盈利改善提供一定缓冲，但投资现金流缺口意味着短期内仍存在外部融资需求。'],
  'shuanghui-dividend': ['FINANCIAL POLICY','高分红是否压缩内部现金余量？','2025 年度拟每 10 股派发现金红利 8 元。在短债覆盖不足背景下，需要将股东回报与投资、融资安排一并分析。','分红方案|10 派 8 元,证据位置|年报第 2 页,分析维度|财务政策,状态|待复核','分红本身不直接等同于负面风险，关键在于经营现金流能否覆盖分红与资本开支。'],
  'shuanghui-audit': ['AUDIT EVIDENCE','标准审计意见提供报表质量支持','安永华明认为公司财务报表在所有重大方面按照企业会计准则编制，公允反映相关财务状况和经营成果。','报告期间|2025 年,审计机构|安永华明,审计意见|标准意见,PDF 页码|第 3 页','存货跌价准备被列为关键审计事项，后续仍需结合猪价和库存结构持续跟踪。'],
  'full-report': ['FULL CREDIT REPORT','双汇发展信用评级资质分析报告','完整报告将行业、经营、财务、调整因素和外部支持分别评价，再形成综合内部风险判断。','风险层级|较高风险,信用趋势|稳定,页码证据|48 项,质量检查|8/8 通过','该结果属于内部研究辅助判断，不对应任何评级机构的正式评级符号。'],
  'note-vanke': ['CREDIT NOTE','股东借款缓释近期兑付压力，但未改变流动性承压趋势','深铁集团提供借款具有短期正面作用，但事件影响不等同于主体信用趋势发生逆转。','类型|重大事件简评,主体|万科企业,研究状态|待确认,证据|4 项','最终判断需要研究员结合非受限现金、债务到期和支持持续性确认。'],
  'note-shuanghui': ['CREDIT NOTE','盈利改善但现金覆盖仍弱','最新季度净利润与经营现金流同比改善，但短期债务增长更加明显，现金短债覆盖率仍然偏低。','类型|季度跟踪简评,主体|双汇发展,研究状态|已生成,证据|7 项','建议继续跟踪自由现金流、分红、资本开支和短债变化。'],
  'note-audit': ['CREDIT NOTE','标准审计意见提供正面支持','审计报告未显示重大保留事项，财务报表质量获得正面支持。','类型|审计事项简评,主体|双汇发展,状态|已复核,证据|3 项','存货跌价准备为关键审计事项，不应因标准意见而停止动态监测。'],
  'watch-debt': ['HIGH PRIORITY','未来 12 个月逐月债务到期分布','这是判断万科近期流动性缺口和再融资压力最重要的基础信息之一。','主体|万科企业,优先级|高,截止日期|08.20,状态|证据不足','需要补充公开债券、银行借款与其他融资工具的逐月到期安排。'],
  'watch-cash': ['HIGH PRIORITY','非受限现金与短期债务覆盖','账面货币资金并不完全等同于可自由动用现金，需要识别受限资金。','主体|双汇发展,优先级|高,当前指标|0.42x,更新频率|季度','如果非受限现金明显低于账面货币资金，实际短债覆盖能力可能进一步下降。'],
  'watch-food': ['HIGH PRIORITY','食品安全与品牌声誉事件','食品安全事件可能通过销量、品牌、渠道和监管处罚影响经营与信用质量。','主体|双汇发展,优先级|高,监测频率|每日,状态|信息缺口','当前缺少充分事件证据，不能据此推断风险较低。'],
  'watch-support': ['MEDIUM PRIORITY','股东支持的额度与持续性','单次资金支持能够缓释短期压力，但持续支持能力与意愿决定中期信用影响。','主体|万科企业,维度|外部支持,更新方式|事件触发,状态|持续关注','跟踪后续借款额度、资金用途、增信条件与股东自身财务能力。'],
  'watch-margin': ['MEDIUM PRIORITY','猪价变化与吨利、毛利率联动','原料价格变化既可能改善成本，也可能压制产品价格，需要观察实际价差。','主体|双汇发展,维度|盈利能力,更新频率|月度,状态|趋势稳定','避免仅根据猪价涨跌直接推断双汇盈利方向。'],
  'watch-dividend': ['MEDIUM PRIORITY','资本开支与现金分红安排','投资和分红同时占用内部现金，是评价自由现金流与融资需求的重要组合。','主体|双汇发展,维度|财务政策,更新频率|半年,状态|需要复核','观察资本开支、分红与经营现金流之间的覆盖关系。'],
  'watch-audit': ['NORMAL MONITORING','审计意见与关键审计事项','年度审计意见为标准意见，存货跌价准备是关键审计事项。','主体|双汇发展,优先级|正常,更新频率|年度,状态|正常','下一年度继续关注审计意见变化和存货减值范围。'],
  'watch-industry': ['NORMAL MONITORING','生猪出栏量与行业供给','2025 年生猪出栏量同比增长 2.4%，猪肉产量同比增长 4.1%。','主体|双汇发展,来源|国家统计局,更新频率|季度,状态|正常','行业事实不自动等同于企业盈利结论。'],
  'factor': ['CREDIT FACTOR','信用因素详情','该因素由公开事实、财务指标和研究判断共同形成，并非单一指标自动打分。','证据类型|财务 + 公告,判断方式|研究复核,状态|动态更新,边界|非正式评级','点击相关证据和监测项，可以继续回溯判断来源。'],
  'metric': ['FINANCIAL METRIC','指标口径与信用含义','页面指标用于帮助理解信用风险，需要结合报告期、计算口径和历史趋势解读。','数据口径|合并报表,数据来源|公开财报,更新方式|定期报告,用途|研究辅助','单一指标触发不等同于最终信用结论。'],
  'scoring': ['SCORING METHOD','信用画像如何得分？','雷达图将盈利、杠杆、现金流、流动性、经营稳定与外部支持统一到 0—100 分的展示尺度。','得分方向|越高越强,用途|相对展示,更新方式|随证据变化,边界|非评级模型','得分服务于前端理解，不模拟外部评级机构的打分模型。'],
  'new-project': ['NEW RESEARCH PROJECT','创建新的主体研究项目','选择研究主体、研究类型和数据截止日期，建立新的信用研究空间。','研究类型|主体 / 事件,主体范围|上市公司,默认流程|建档与画像,状态|展示功能','当前为前端产品展示，可在正式实现时接入主体搜索和任务创建。'],
  'new-watch': ['NEW MONITORING ITEM','添加持续关注项','为特定主体创建有优先级、截止日期和触发条件的跟踪任务。','优先级|高 / 中 / 正常,状态|待跟踪,更新方式|定期 / 事件,负责人|研究员','关注项会出现在动态清单中，并可关联信用画像和报告。'],
  'generate-report': ['GENERATE REPORT','选择要生成的研究成果','可以生成完整主体报告、重大事件简评、季度跟踪简评或审计事项简评。','完整报告|主体全景,事件简评|新增事项,跟踪简评|定期更新,复核|人工确认','所有报告类型共享统一的证据、判断与免责声明。'],
  'notifications': ['NOTIFICATIONS','研究提醒','这里汇总项目状态、风险事项截止日期和报告复核提醒。','风险提醒|2 项,复核提醒|1 项,证据更新|3 项,系统状态|正常','优先处理高优先级风险事项和即将到期的动态清单。']
};

const drawer = $('#detailDrawer');
const backdrop = $('#drawerBackdrop');
function openDrawer(key) {
  const item = drawerData[key];
  if (!item) return;
  const facts = item[3].split(',').map(pair => pair.split('|'));
  $('#drawerContent').innerHTML = `<span class="drawer-eyebrow">${item[0]}</span><h2 class="drawer-title">${item[1]}</h2><p class="drawer-lead">${item[2]}</p><section class="drawer-section"><h3>关键信息</h3><div class="drawer-facts">${facts.map(([name,value]) => `<div><span>${name}</span><b>${value}</b></div>`).join('')}</div></section><section class="drawer-section"><h3>研究提示</h3><p>${item[4]}</p></section><button class="drawer-action">记录研究意见</button>`;
  $('.drawer-action').addEventListener('click', () => toast('研究意见已记录到当前项目'));
  drawer.classList.add('show');
  backdrop.classList.add('show');
}
function closeDrawer() { drawer.classList.remove('show'); backdrop.classList.remove('show'); }
function bindDetailButtons() { $$('[data-detail]').forEach(node => { node.onclick = () => openDrawer(node.dataset.detail); }); }
bindDetailButtons();
$('#drawerClose').addEventListener('click', closeDrawer);
backdrop.addEventListener('click', closeDrawer);

const searchModal = $('#searchModal');
function openSearch() { searchModal.classList.add('show'); setTimeout(() => $('input', searchModal).focus(), 60); }
$('#searchOpen').addEventListener('click', openSearch);
searchModal.addEventListener('click', event => { if (event.target === searchModal) searchModal.classList.remove('show'); });
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
  if (event.key === 'Escape') { searchModal.classList.remove('show'); closeDrawer(); }
});

$$('.view-switch button').forEach(button => button.addEventListener('click', () => { $$('.view-switch button').forEach(node => node.classList.remove('active')); button.classList.add('active'); toast(`${button.textContent.trim()}视图已切换`); }));
$$('.issuer-filter button').forEach(button => button.addEventListener('click', () => { $$('.issuer-filter button').forEach(node => node.classList.remove('active')); button.classList.add('active'); toast(`已筛选：${button.textContent}`); }));

