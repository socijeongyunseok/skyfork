import {AppState} from 'react-native'
import {act, renderHook} from '@testing-library/react-native'

import {forkPrefs} from '../prefs'
import {useUndoPublish} from '../useUndoPublish'

let onAppState: ((state: string) => void) | undefined

beforeEach(() => {
  jest.useFakeTimers()
  forkPrefs.set(['undoSeconds'], 5)
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, cb) => {
    onAppState = state => cb(state as never)
    return {remove: jest.fn()}
  })
})
afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

async function start() {
  const hook = renderHook(() => useUndoPublish())
  const settled = jest.fn()
  await act(async () => {
    void hook.result.current.wait().then(settled)
    await Promise.resolve()
  })
  return {hook, settled}
}

describe('useUndoPublish', () => {
  it('sends after the delay, not before', async () => {
    const {hook, settled} = await start()
    expect(hook.result.current.sendAt).not.toBeNull()
    await act(async () => {
      await jest.advanceTimersByTimeAsync(4900)
    })
    expect(settled).not.toHaveBeenCalled()
    await act(async () => {
      await jest.advanceTimersByTimeAsync(200)
    })
    expect(settled).toHaveBeenCalledWith(true)
    expect(hook.result.current.sendAt).toBeNull()
  })

  it('does not send once undone', async () => {
    const {hook, settled} = await start()
    await act(async () => {
      expect(hook.result.current.undo()).toBe(true)
      await jest.advanceTimersByTimeAsync(10e3)
    })
    expect(settled).toHaveBeenCalledTimes(1)
    expect(settled).toHaveBeenCalledWith(false)
    expect(hook.result.current.undo()).toBe(false)
  })

  it('sends right away when the app goes to the background', async () => {
    const {settled} = await start()
    await act(async () => {
      onAppState?.('background')
      await Promise.resolve()
    })
    expect(settled).toHaveBeenCalledWith(true)
  })

  it('does not wait when turned off', async () => {
    forkPrefs.set(['undoSeconds'], 0)
    const {hook, settled} = await start()
    expect(settled).toHaveBeenCalledWith(true)
    expect(hook.result.current.sendAt).toBeNull()
  })
})
