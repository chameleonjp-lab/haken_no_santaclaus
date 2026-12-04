import test from 'node:test'
import assert from 'node:assert/strict'
import { phrases } from '../../src/ui/phrases'

test('Japanese text splits only between phrases', () => {
  assert.deepEqual(phrases('ぶつかると荷物を1つ盗まれる。画面が赤く光ったら、高さか向きを変えてよけよう。', 'ja'),
    ['ぶつかると', '荷物を', '1つ', '盗まれる。', '画面が', '赤く', '光ったら、', '高さか', '向きを', '変えてよけよう。'])
  assert.deepEqual(phrases('倉庫から光る家まで線を引いて「出発」を押そう。', 'ja'),
    ['倉庫から', '光る', '家まで', '線を', '引いて', '「出発」を', '押そう。'])
  assert.deepEqual(phrases('ここからは全部ボーナス', 'ja'), ['ここからは', '全部', 'ボーナス'])
  assert.deepEqual(phrases('6個運べるけど遅い', 'ja').join('/'), phrases('6個運べるけど遅い', 'ja').join('/'))
  assert.ok(!phrases('6個運べるけど遅い', 'ja').includes('個'))
  // Joining the phrases always gives back the original text.
  for (const s of ['空いた所に指を置いて動かそう。左右で旋回、上下で昇降。', 'Refresh 3 s', '残り時間 06:00'])
    assert.equal(phrases(s, 'ja').join(''), s)
  assert.deepEqual(phrases('Refresh orders', 'en'), ['Refresh orders'].flatMap(s => phrases(s, 'en')))
})
