import assert from 'node:assert/strict'

export async function checkData({page,click,type,shot}) {
  const request=async (label,path)=>{
    const reply=page.waitForResponse(r=>r.url().endsWith('/rpc/'+path))
    await click(label)
    assert.equal((await reply).status(),200,path)
    await page.waitForTimeout(350)
  }
  const capture=async name=>{
    for (const [size,width,height] of [['desktop',1200,760],['phone',390,844]]) {
      await page.setViewportSize({width,height})
      await page.waitForTimeout(250)
      await shot(name+'-'+size)
    }
    await page.setViewportSize({width:1200,height:760})
    await page.waitForTimeout(200)
  }
  await request('Bộ sưu tập','collections/list')
  await click('Tạo bộ sưu tập')
  await type(0,'Công việc')
  await request('Lưu','collections/create')
  await request('Công việc','collections/records/list')
  await click('Thêm bản ghi')
  await type(0,'Soạn thư')
  await request('Lưu','collections/records/save')
  await click('Soạn thư')
  await click('Chỉnh sửa')
  await type(0,' mới')
  await request('Lưu','collections/records/save')
  await capture('collection-light')
  await click(/Soạn thư/)
  await click('Xoá')
  await request('Xoá','collections/records/archive')
  await click(/Soạn thư/)
  await request('Khôi phục','collections/records/archive')
  await page.reload()
  await request('Bộ sưu tập','collections/list')
  await request('Công việc','collections/records/list')
  await page.getByRole('button',{name:/Soạn thư/}).first().waitFor()
  await click('Trò chuyện')
  await request('Cài đặt','spaces/members/list')
  await click('Màu tối')
  await request('Bộ sưu tập','collections/list')
  await request('Công việc','collections/records/list')
  await capture('collection-dark')
  await click("Trò chuyện")
}
