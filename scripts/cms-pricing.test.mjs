import test from 'node:test';
import assert from 'node:assert/strict';
import {convert,convertOfficePrices,formatPrice,roundPrice} from './cms/pricing.mjs';

const rates={USD:1,SGD:1.35,KRW:1380,IDR:16250};
const currency={'en-sg':'SGD','ko-kr':'KRW','en-xx':'XXX'};

test('converted prices round to three significant figures', () => {
  assert.equal(roundPrice(1234.5),1230);
  assert.equal(roundPrice(1234567),1230000);
  assert.equal(roundPrice(87.4),87.4);
  assert.equal(convert(1000,'SGD','KRW',rates),1020000);
  assert.equal(convert(1000,'SGD','SGD',rates),1000);
  assert.equal(convert(1000,'SGD','XXX',rates),null);
  assert.equal(formatPrice('SGD',1350),'SGD 1,350');
});

test('auto prices convert per edition; manual prices and unknown currencies stay', () => {
  const content={offices:{
    auto:{services:'Hot desk | SGD 500\nPrivate office | SGD 2,000',pricing:{currency:'SGD',mode:'auto',amounts:[500,2000]},
      translations:{'ko-kr':{services:'핫 데스크 | SGD 500\n개인 사무실 | SGD 2,000'},'en-xx':{services:'Hot desk | SGD 500\nPrivate office | SGD 2,000'}}},
    manual:{services:'Hot desk | SGD 500',pricing:{currency:'SGD',mode:'manual',amounts:[500]},translations:{'ko-kr':{services:'핫 데스크 | KRW 600,000'}}},
  }};
  const result=convertOfficePrices(content,locale=>currency[locale],rates);
  assert.equal(result.offices.auto.translations['ko-kr'].services,'핫 데스크 | KRW 511,000\n개인 사무실 | KRW 2,040,000');
  assert.equal(result.offices.auto.translations['en-xx'].services,content.offices.auto.translations['en-xx'].services);
  assert.equal(result.offices.manual,content.offices.manual);
  assert.equal(convertOfficePrices(content,locale=>currency[locale],null),content);
});
