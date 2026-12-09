Page({
  data: {
    raceId: '',
    plannedFeatures: [
      '赛事基础信息（名称 / 城市 / 日期 / 距离）',
      '等级与认证标签（World Athletics Label / 中国田协认证）',
      '报名时间与官网跳转',
      '加入倒计时入口',
    ],
  },

  onLoad(query: Record<string, string | undefined>) {
    this.setData({ raceId: query.raceId ?? '' })
  },
})
