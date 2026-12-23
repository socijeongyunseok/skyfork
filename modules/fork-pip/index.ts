import {requireOptionalNativeModule} from 'expo-modules-core'

type ForkPipModule = {
  isSupported(): boolean
  open(
    url: string,
    positionSeconds: number,
    width: number,
    height: number,
    title: string,
  ): void
}

/** Android only. Null on iOS, web and builds without the native code. */
const NativeModule = requireOptionalNativeModule<ForkPipModule>('ForkPip')

export function isPipSupported(): boolean {
  return NativeModule?.isSupported() ?? false
}

export function openPip({
  url,
  positionSeconds = 0,
  aspectRatio,
  title,
}: {
  url: string
  positionSeconds?: number
  aspectRatio?: {width: number; height: number}
  title: string
}) {
  NativeModule?.open(
    url,
    Number.isFinite(positionSeconds) ? Math.max(0, positionSeconds) : 0,
    Math.round(aspectRatio?.width ?? 16),
    Math.round(aspectRatio?.height ?? 9),
    title,
  )
}
