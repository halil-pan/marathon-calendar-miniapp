import { formatMonthLabel } from '../../utils/date'

Page({
  data: {
    monthLabel: formatMonthLabel(new Date()),
    plannedFeatures: ['月视图日历与赛事标记', '按地区 / 距离 / 等级筛选', '点击日期查看当日赛事'],
  },

  onLoad() {
    wx.setNavigationBarTitle({ title: '赛事日历' })
  },
})
