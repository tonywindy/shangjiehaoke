import assert from 'node:assert/strict';
import test from 'node:test';
import { readSheet } from 'read-excel-file/node';
import { fileURLToPath } from 'node:url';

import {
  extractKnowledgePointRows,
  groupKnowledgePointRows,
  parseDelimitedText,
  reconcileKnowledgePoints,
  seatRowIndexes,
} from '../../teacher-workspace/v07/knowledge-import.js';

test('Excel 合并单元格后的空白单元会继承上一单元', () => {
  const rows = [
    ['单元', '知识点'],
    ['第一单元', '认识更大的数'],
    ['', '人口普查'],
    ['第二单元', '线与角'],
    ['', '平移与平行'],
  ];
  assert.deepEqual(extractKnowledgePointRows(rows), [
    { unitName: '第一单元', name: '认识更大的数' },
    { unitName: '第一单元', name: '人口普查' },
    { unitName: '第二单元', name: '线与角' },
    { unitName: '第二单元', name: '平移与平行' },
  ]);
});

test('单列中的单元标题会建立分组而不是被当成知识点', () => {
  const rows = [
    ['第一单元 认识更大的数'],
    ['数一数'],
    ['人口普查'],
    ['第二单元 线与角'],
    ['线的认识'],
  ];
  const items = extractKnowledgePointRows(rows);
  assert.equal(items.length, 3);
  assert.deepEqual(groupKnowledgePointRows(items).map((group) => [group.unitName, group.knowledgePoints.length]), [
    ['第一单元 认识更大的数', 2],
    ['第二单元 线与角', 1],
  ]);
});

test('纯一列清单可以使用教师填写的默认单元', () => {
  assert.deepEqual(extractKnowledgePointRows([['口算'], ['竖式']], { fallbackUnit: '第三单元' }), [
    { unitName: '第三单元', name: '口算' },
    { unitName: '第三单元', name: '竖式' },
  ]);
});

test('讲台在下方时按相反视觉顺序展示排号', () => {
  assert.deepEqual(seatRowIndexes(4, 'top'), [0, 1, 2, 3]);
  assert.deepEqual(seatRowIndexes(4, 'bottom'), [3, 2, 1, 0]);
});

test('四上过关表 35 项按原顺序完整导入，中文逗号和两组综合实践均保留', async () => {
  const file = fileURLToPath(new URL('../../teacher-workspace/assets/四年级上册知识点过关表.xlsx', import.meta.url));
  const rows = await readSheet(file);
  const items = extractKnowledgePointRows(rows);
  assert.equal(items.length, 35);
  assert.deepEqual(groupKnowledgePointRows(items).map(g => g.knowledgePoints.length), [6,2,3,5,2,6,1,3,2,4,1]);
  assert.equal(items[6].unitName, '综合实践（一）');
  assert.equal(items.at(-1).unitName, '综合实践（二）');
  assert.ok(items.at(-1).name.endsWith('厚植爱国情怀。'));
  const pasted = rows.map(row => row.join('\t')).join('\n');
  assert.deepEqual(extractKnowledgePointRows(parseDelimitedText(pasted)), items);
});

test('横向过关表仅读取表头，继承单元并忽略学生及过关情况', () => {
  const items = extractKnowledgePointRows([
    ['过关表'], ['', '', '第一单元', null, '综合实践', '第二单元', '综合实践'],
    ['序号','姓名','甲','乙，丙','编码','丁','导航'],
    [1, '示例学生', '√', '×', null, '√','√'],
  ]);
  assert.deepEqual(items.map(item => item.name), ['甲','乙，丙','编码','丁','导航']);
  assert.deepEqual(items.map(item => item.unitName), ['第一单元','第一单元','综合实践（一）','第二单元','综合实践（二）']);
});

test('单元改序保留相同知识点的原 ID，其他知识点及历史判断不被挪用', () => {
  const old = [{id:'law',unitName:'第四单元 运算律',name:'乘法分配律',createdAt:5},
    {id:'other',unitName:'第五单元 方向与位置',name:'确定位置'}];
  const next = [{id:'new',unitName:'第五单元运算律',name:'乘法分配律'},
    {id:'new2',unitName:'第六单元图形的奥秘',name:'确定位置'}];
  const result = reconcileKnowledgePoints(old, next, 100);
  assert.deepEqual(result.map(item => item.id), ['law','new2','other']);
  assert.equal(result[0].createdAt, 5);
  assert.equal(result[2].archivedAt, 100);
  assert.deepEqual(reconcileKnowledgePoints(result, next, 200), result);
});
