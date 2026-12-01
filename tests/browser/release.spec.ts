import {act,expect,tap,test} from './fixture';

test('T02 T29 T38 a parcel reaches its house offline, and flight gaps require resume',async({game:p,context})=>{
  await context.setOffline(true);
  await tap(p,'start');
  await tap(p,'accept');await tap(p,'pickup');
  const target=(await p.locator('.match-target').innerText()).replace(/^#\d+\s*/,'').trim();
  await act(p,'box').filter({hasText:target}).tap({force:true});
  await tap(p,'receive');await tap(p,'route');await tap(p,'confirm');await tap(p,'summon');
  await p.clock.fastForward(1100);await tap(p,'board');
  await p.clock.fastForward(900);await p.clock.fastForward(200);
  await expect(p.locator('#stick')).toBeVisible();
  await p.clock.fastForward(250);await expect(act(p,'resume')).toHaveCount(0);
  await p.clock.fastForward(251);await expect(act(p,'resume')).toBeVisible();
  await tap(p,'resume');
  for(let i=0;i<250 && !await act(p,'skipReturn').count();i++)await p.clock.fastForward(200);
  await expect(p.locator('.hud')).toContainText('1 / 8');
  await expect(act(p,'skipReturn')).toBeVisible();
  await p.locator('#shell').focus();await p.keyboard.press('Enter');
  await expect(act(p,'skipReturn')).toBeVisible();
  await tap(p,'skipReturn');await expect(act(p,'skipReturn')).toHaveCount(0);
});
