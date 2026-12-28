import assert from 'node:assert/strict'

export async function checkPages({page,click,type,shot,post}) {
  const request=async (label,path)=>{
    const reply=page.waitForResponse(r=>r.url().endsWith('/rpc/'+path))
    await click(label)
    assert.equal((await reply).status(),200,path)
    await page.waitForTimeout(180)
  }
  await request('Cài đặt','spaces/members/list')
  await shot('settings-light')
  await click('Màu tối')
  await page.locator('body.dark').waitFor()
  await click('English')
  await page.getByRole('button',{name:'Tiếng Việt',exact:true}).waitFor()
  await page.reload()
  await request('Settings','spaces/members/list')
  assert.equal(await page.locator('body.dark').count(),1)
  await click('Tiếng Việt')
  await click('Màu sáng')
  await page.locator('body.dark').waitFor({state:'detached'})
  for (const [label,path] of [
    ['Phê duyệt','approvalRules/effective'],['Bộ nhớ','memory/list'],
    ['Mức sử dụng','usage/breakdown'],['Ứng dụng đã kết nối','connections/list'],
    ['Trang','pages/list'],['Mô hình','models/list'],
  ]) {
    await request(label,path)
    await shot(path.split('/')[0])
    if(path==='memory/list'){
      await click('Chỉnh sửa')
      await page.locator('input').nth(1).click()
      await page.keyboard.press('Control+a')
      await page.keyboard.insertText('Ghi chú kiểm tra')
      await request('Lưu','memory/update')
      await page.reload()
      await request('Cài đặt','spaces/members/list')
      const loaded=page.waitForResponse(r=>r.url().endsWith('/rpc/memory/list'))
      await request('Bộ nhớ','memory/list')
      assert((await (await loaded).json()).json.some(doc=>doc.content==='Ghi chú kiểm tra'))
    }
    if(path==='usage/breakdown'){
      await request('7 ngày','usage/breakdown')
      await request('30 ngày','usage/breakdown')
    }
    if(path==='approvalRules/effective'){
      const change=async (label,endpoint)=>{
        const refresh=page.waitForResponse(r=>r.url().endsWith('/rpc/approvalRules/effective'))
        await request(label,endpoint)
        const {json}=await (await refresh).json()
        await page.waitForTimeout(200)
        return json
      }
      const ask=await change(/^Hỏi$/,'autoReview/set')
      assert.equal(ask.mode,'ask')
      await page.reload()
      await request('Cài đặt','spaces/members/list')
      const loaded=page.waitForResponse(r=>r.url().endsWith('/rpc/approvalRules/effective'))
      await request('Phê duyệt','approvalRules/effective')
      assert.equal((await (await loaded).json()).json.mode,'ask')
      await type(1,'example.test')
      const added=await change('Hỏi trước khi truy cập','approvalRules/set')
      assert(added.rules.some(r=>r.matchValue==='example.test'&&r.effect==='require_approval'))
      const edited=await change('Từ chối','approvalRules/set')
      assert(edited.rules.some(r=>r.matchValue==='example.test'&&r.effect==='deny'))
      const removed=await change(/^Xoá$/,'approvalRules/remove')
      assert(!removed.rules.some(r=>r.matchValue==='example.test'))
    }
    await request('Đóng','spaces/members/list')
  }
  await click('Trò chuyện')
  const refusal=page.waitForResponse(r=>r.url().endsWith('/rpc/calendar/range'))
  await click('Lịch')
  assert.equal((await refusal).status(),403)
  await page.getByRole('button',{name:'Thử lại'}).first().waitFor()
  await post('/rpc/preferences/update',{json:{labToggle:{feature:'calendar',enabled:true}}})
  await request('Thử lại','calendar/range')
  await shot('calendar-light')
  await page.context().setOffline(true)
  try {
    await click('Tháng sau')
    await page.getByRole('button',{name:'Thử lại'}).first().waitFor()
  } finally {
    await page.context().setOffline(false)
  }
  await request('Thử lại','calendar/range')
  await request('Hôm nay','calendar/range')
  await click('Mới')
  await type(0,'Họp nhóm')
  await request('Lưu','calendar/createEntry')
  await page.getByRole('button',{name:'Mới'}).first().waitFor()
  await click('Lịch trình')
  await shot('schedule')
  await click(/Họp nhóm/)
  await type(3,'Ghi chú thử')
  await click('Cả ngày')
  await request('Lưu','calendar/updateEntry')
  await click(/Họp nhóm/)
  await click(/^Xoá$/)
  await request(/^Xoá$/,'calendar/deleteEntry')
  await page.getByRole('button',{name:/Họp nhóm/}).waitFor({state:'detached'})
  await request('Bộ sưu tập','collections/list')
  await shot('collections')
  await click('Trò chuyện')
  await request('Cài đặt','spaces/members/list')
  await click('Màu tối')
  await page.setViewportSize({width:390,height:844})
  await page.waitForTimeout(200)
  await shot('settings-phone-dark')
  await request('Lịch','calendar/range')
  await shot('calendar-phone-dark')
  await click('Quy trình')
  await request(/Helper/,'routines/list')
  await shot('routines')
  await click('Trò chuyện')
  await page.setViewportSize({width:1200,height:760})
  await page.waitForTimeout(300)
  await request('Cài đặt','spaces/members/list')
  await click('Màu sáng')
  await click('Trò chuyện')
}
