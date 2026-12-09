const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

const source = fs.readFileSync(path.join(__dirname, '../src/features/modem/smsDate.ts'), 'utf8')
const context = { exports: {}, Date }
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, context)
const format = (raw) => context.exports.formatSmsDate(raw, 'en-GB')
const display = (date) => date.toLocaleString('en-GB')

test('B31 inbox timestamps use signed quarter-hours, including across day and year boundaries', () => {
  for (const [raw, utc] of [
    ['24,02,29,07,00,00,+32', '2024-02-28T23:00:00Z'],
    ['00,01,01,00,00,00,+23', '1999-12-31T18:15:00Z'],
    ['04,12,31,23,30,00,-14', '2005-01-01T03:00:00Z'],
    ['12,6,1,2,3,4,+00', '2012-06-01T02:03:04Z'],
  ]) assert.equal(format(raw), display(new Date(utc)))
})

test('zone-less inbox, legacy sent and ISO timestamps keep their display behavior', () => {
  const local = display(new Date(2012, 5, 1, 2, 3, 4))
  assert.equal(format('12,06,01,02,03,04'), local)
  assert.equal(format('12;06;01;02;03;04;+8'), local)
  assert.equal(format('2012-06-01T02:03:04Z'), display(new Date('2012-06-01T02:03:04Z')))
})

test('unavailable, invalid and unrecognized timestamps remain distinguishable', () => {
  assert.equal(format(undefined), '')
  assert.equal(format(''), '')
  for (const raw of ['23,02,29,12,00,00,+32', '24,04,01,24,00,00,+00', 'unknown']) {
    assert.equal(format(raw), raw)
  }
})
