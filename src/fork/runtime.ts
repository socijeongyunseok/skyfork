/*
 * The signed-in account and its appview client, for fork code that runs
 * outside React (history recording, translation context). Kept up to date by
 * `ForkGlobals`, which is mounted in the app shell.
 */
import {type useAppviewClient} from '#/state/session'

type Runtime = {
  did: string | undefined
  client: ReturnType<typeof useAppviewClient> | undefined
}

let runtime: Runtime = {did: undefined, client: undefined}

export function setForkRuntime(next: Runtime) {
  runtime = next
}

export function getForkRuntime(): Runtime {
  return runtime
}
