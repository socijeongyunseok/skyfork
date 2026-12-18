import {MetricsClient} from '#/analytics/metrics/client'
import {type Events} from '#/analytics/metrics/types'

export type {Events as Metrics} from '#/analytics/metrics/types'
export * from '#/analytics/metrics/utils'
export const metrics = new MetricsClient<Events>()

/*
 * fork: product metrics are sent to Bluesky's events.bsky.app. They stay off
 * in this fork unless a build opts in with EXPO_PUBLIC_FORK_ENABLE_METRICS=1.
 */
if (process.env.EXPO_PUBLIC_FORK_ENABLE_METRICS !== '1') {
  metrics.track = () => {}
}
