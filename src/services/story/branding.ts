// 卖家品牌配置：售卖前只需修改这一个文件
export interface ShareBranding {
  watermark: string   // 海报水印文案
  siteUrl: string     // 完整线上地址（含 base 路径，勿用 origin 拼接）
  qrTarget: string    // 二维码内容（可带渠道参数，便于统计转化）
  contact: string     // 海报底部联系方式行
}

export const SHARE_BRAND: ShareBranding = {
  watermark: '情侣关系健康度测评',
  siteUrl: 'https://your-domain.com/companion-survey/',
  qrTarget: 'https://your-domain.com/companion-survey/',
  contact: '扫码测你们的 · 完整版见主页',
}
