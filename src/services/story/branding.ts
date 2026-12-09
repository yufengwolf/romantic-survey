// 分享品牌配置。siteUrl / qrTarget 留空表示运行时使用当前站点根路径，
// 这样 CF Pages 换域名时无需改代码。
export interface ShareBranding {
  watermark: string
  siteUrl: string
  qrTarget: string
  contact: string
}

export const SHARE_BRAND: ShareBranding = {
  watermark: '情侣关系健康度测评',
  siteUrl: '',
  qrTarget: '',
  contact: '扫码测你们的 · 完整版见主页',
}

export function currentSiteUrl(): string {
  if (typeof window === 'undefined') return '/'
  return `${window.location.origin}${import.meta.env.BASE_URL}`
}

export function siteUrl(brand: ShareBranding): string {
  return brand.siteUrl || currentSiteUrl()
}

export function qrTarget(brand: ShareBranding): string {
  return brand.qrTarget || currentSiteUrl()
}
