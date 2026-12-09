/**
 * 自定义导航栏。
 * Skyline 渲染引擎不支持原生导航栏（navigation-bar 组件），
 * 因此全局使用 navigationStyle: custom + 本组件。
 */
const DEFAULT_BAR_HEIGHT = 44
const DEFAULT_STATUS_BAR_HEIGHT = 20

Component({
  options: {
    addGlobalClass: true,
  },

  properties: {
    title: {
      type: String,
      value: '',
    },
    showBack: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    statusBarHeight: DEFAULT_STATUS_BAR_HEIGHT,
    barHeight: DEFAULT_BAR_HEIGHT,
  },

  lifetimes: {
    attached() {
      const { statusBarHeight } = wx.getWindowInfo()
      this.setData({
        statusBarHeight: statusBarHeight ?? DEFAULT_STATUS_BAR_HEIGHT,
      })
    },
  },

  methods: {
    onBack() {
      if (getCurrentPages().length > 1) {
        wx.navigateBack()
        return
      }
      wx.switchTab({ url: '/pages/calendar/index' })
    },
  },
})
