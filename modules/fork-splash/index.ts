import {requireOptionalNativeModule} from 'expo-modules-core'

type ForkSplashModule = {
  setTheme(name: string | null): boolean
}

/** Android only. Null on iOS, web and builds without the native code. */
const NativeModule = requireOptionalNativeModule<ForkSplashModule>('ForkSplash')

/**
 * The style Android draws the start screen with from the next launch on, or
 * null for the one in the manifest. False if it can't be changed.
 */
export function setSplashTheme(name: string | null): boolean {
  return NativeModule?.setTheme(name) ?? false
}
