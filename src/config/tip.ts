/**
 * 赞赏入口配置（纯静态，无订单、无后端、无状态校验）。
 * 换码：用新的微信收款码图片覆盖 public/tip/wechat.jpg 即可，无需改代码。
 */
export const TIP_CONFIG = {
  enabled: true,
  qr: `${import.meta.env.BASE_URL}tip/wechat.jpg`,
} as const
