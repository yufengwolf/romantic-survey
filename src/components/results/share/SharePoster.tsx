import { QRCodeSVG } from 'qrcode.react'
import type { StoryBundle, ShareBranding } from '@/services/story'
import { qrTarget } from '@/services/story'
import { sections } from '@/data/questions'
import type { PosterTheme } from './PosterThemeTokens'
import { PosterRadar } from './PosterRadar'

interface SharePosterProps {
  story: StoryBundle
  theme: PosterTheme
  brand: ShareBranding
}

const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"

/**
 * 750×1000 竖版海报。
 * 高度预算：内容区 912px（1000 - 上下 44）
 * 顶栏22 + 昵称(20+42) + 类型卡(24+208) + 默契(18+72) + 雷达(6+232) + 图例22
 * + 高光(14+98) + 底栏(≈110) = 886，剩余空间由底栏 marginTop:auto 吸收，绝不溢出裁切。
 */
export function SharePoster({ story, theme, brand }: SharePosterProps) {
  const { type, telepathy, highlights, date, names } = story

  const labels = sections.map((s) => s.name)
  const valuesA = sections.map((s) => story.sectionScoresA[s.id])
  const valuesB = sections.map((s) => story.sectionScoresB[s.id])

  return (
    <div
      style={{
        width: 750,
        height: 1000,
        background: theme.bg,
        color: theme.textPrimary,
        fontFamily: FONT_STACK,
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
        padding: '44px 48px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 顶部：水印 + 日期 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 18,
          color: theme.watermark,
          letterSpacing: 1.5,
          flexShrink: 0,
          height: 22,
        }}
      >
        <span>{brand.watermark}</span>
        <span>{date}</span>
      </div>

      {/* 昵称 */}
      <div
        style={{
          marginTop: 20,
          height: 42,
          fontSize: 32,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          flexShrink: 0,
        }}
      >
        <span style={{ color: theme.accent }}>{names.a || 'A'}</span>
        <HeartIcon color={theme.accent} />
        <span style={{ color: theme.accentB }}>{names.b || 'B'}</span>
      </div>

      {/* 类型名 + 金句 */}
      <div
        style={{
          marginTop: 24,
          background: theme.panelBg,
          border: `1px solid ${theme.panelBorder}`,
          borderRadius: 26,
          boxShadow: theme.panelShadow,
          padding: '24px 30px',
          textAlign: 'center',
          flexShrink: 0,
          height: 208,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontSize: 16,
            color: theme.textSecondary,
            letterSpacing: 5,
            textTransform: 'uppercase',
          }}
        >
          Relationship Type
        </div>
        <div
          style={{
            fontSize: 58,
            fontWeight: 800,
            marginTop: 8,
            color: theme.accent,
            letterSpacing: 2,
            lineHeight: 1.1,
          }}
        >
          {type.name}
        </div>
        <div
          style={{
            fontSize: 21,
            marginTop: 10,
            lineHeight: 1.4,
            color: theme.textPrimary,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          「{type.tagline}」
        </div>
      </div>

      {/* 默契指数 */}
      <div
        style={{
          marginTop: 18,
          height: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
          <span style={{ fontSize: 15, color: theme.textSecondary, letterSpacing: 2 }}>
            SYNC
          </span>
          <span style={{ fontSize: 19, color: theme.textSecondary }}>默契指数</span>
        </div>
        <span
          style={{
            fontSize: 76,
            fontWeight: 800,
            color: theme.textPrimary,
            fontVariantNumeric: 'tabular-nums',
            lineHeight: 0.95,
          }}
        >
          {telepathy.percent}
          <span style={{ fontSize: 34 }}>%</span>
        </span>
        <span
          style={{
            fontSize: 19,
            padding: '6px 14px',
            borderRadius: 999,
            background: theme.chipBg,
            color: theme.chipText,
          }}
        >
          {telepathy.levelLabel}
        </span>
      </div>

      {/* 雷达图 */}
      <div
        style={{
          marginTop: 4,
          height: 236,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <PosterRadar
          labels={labels}
          valuesA={valuesA}
          valuesB={valuesB}
          theme={theme}
          size={236}
          fontSize={14}
        />
      </div>

      {/* 图例 */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 32,
          fontSize: 17,
          color: theme.textSecondary,
          height: 22,
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <LegendDot color={theme.radarA} label={names.a || 'A'} />
        <LegendDot color={theme.radarB} label={names.b || 'B'} />
      </div>

      {/* 高光金句（最多 2 条，2 行内完整展示） */}
      <div
        style={{
          marginTop: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          flexShrink: 0,
        }}
      >
        {highlights.slice(0, 2).map((h, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              fontSize: 18,
              color: theme.textPrimary,
              background: theme.accentSoft,
              borderRadius: 14,
              padding: '11px 18px',
              lineHeight: 1.35,
              height: 44,
              boxSizing: 'border-box',
            }}
          >
            <span style={{ flexShrink: 0, marginTop: 1 }}>
              <SparkIcon color={theme.accent} />
            </span>
            <span
              style={{
                flex: 1,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {h.kind === 'consensus' ? h.questionText : `「${h.questionText}」`}
            </span>
          </div>
        ))}
      </div>

      {/* 底部：二维码 + 联系方式 */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: 18,
          borderTop: `1px solid ${theme.divider}`,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            background: theme.qrBg,
            borderRadius: 14,
            padding: 9,
            lineHeight: 0,
          }}
        >
          <QRCodeSVG
            value={qrTarget(brand)}
            size={84}
            fgColor={theme.qrColor}
            bgColor={theme.qrBg}
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 23,
              fontWeight: 700,
              color: theme.textPrimary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {brand.contact}
          </div>
          <div style={{ fontSize: 17, color: theme.textSecondary, marginTop: 6 }}>
            {brand.watermark} · 25 题 · 5 维度 · 约 10 分钟
          </div>
        </div>
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          width: 12,
          height: 12,
          borderRadius: 6,
          background: color,
          display: 'inline-block',
        }}
      />
      {label}
    </span>
  )
}

function HeartIcon({ color }: { color: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" style={{ display: 'inline-block' }}>
      <path
        d="M12 21s-7.5-4.9-10-9.3C.4 8.9 2 5 5.7 5c2 0 3.4 1.1 4.3 2.6C10.9 6.1 12.3 5 14.3 5 18 5 19.6 8.9 22 11.7 19.5 16.1 12 21 12 21z"
        fill={color}
      />
    </svg>
  )
}

function SparkIcon({ color }: { color: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" fill={color} />
    </svg>
  )
}
