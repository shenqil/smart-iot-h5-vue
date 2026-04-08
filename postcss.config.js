// postcss.config.js
export default {
  plugins: {
    'postcss-px-to-viewport-8-plugin': {
      // 1. 核心配置：设计稿宽度
      // 如果你的设计稿是 750px，这里写 750；如果是 375px，写 375
      viewportWidth: 375,

      // 2. 单位转换配置
      unitToConvert: 'px', // 需要转换的单位
      viewportUnit: 'vw', // 期望转换成的单位
      fontViewportUnit: 'vw', // 字体使用的单位
      unitPrecision: 5, // 转换后的精度（保留小数位数）

      // 3. 过滤规则
      propList: ['*'], // 所有属性（width, height, padding等）都转换
      selectorBlackList: [
        // 不进行转换的选择器
        '.ignore',
        '.hairlines',
        'var-hover-overlay', // 建议保留，避免 Varlet 的点击水波纹层变形
      ],

      // 4. 边界处理
      minPixelValue: 1, // 小于或等于 1px 不转换（保持极细边框）
      mediaQuery: false, // 是否在媒体查询中也转换 px

      // 5. 关键修正：不要排除 node_modules，确保 Varlet 组件也适配
      exclude: [], // 保持为空，或者只排除你确定的非移动端插件

      landscape: false, // 是否处理横屏情况
    },
  },
}
