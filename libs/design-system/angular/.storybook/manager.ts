import { inject, pageview } from '@vercel/analytics'
import { CURRENT_STORY_WAS_SET } from 'storybook/internal/core-events'
import { addons } from 'storybook/manager-api'

// Storybook sets this global.
declare const CONFIG_TYPE: 'DEVELOPMENT' | 'PRODUCTION'

// Only a built Storybook reports page views, not `storybook dev`.
if (CONFIG_TYPE === 'PRODUCTION') {
  // Vercel counts a view when the path of the URL changes. Storybook changes only the
  // query, so each story and docs page is reported here instead.
  inject({ mode: 'production', disableAutoTrack: true })

  addons.register('hieno/analytics', (api) => {
    let lastPath = ''
    api.on(
      CURRENT_STORY_WAS_SET,
      ({ storyId, viewMode }: { storyId: string; viewMode: string }) => {
        const path = `/${viewMode}/${storyId}`
        if (path === lastPath) return
        lastPath = path
        pageview({ path })
      },
    )
  })
}
