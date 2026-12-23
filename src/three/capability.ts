let weak: boolean | undefined
/** True without WebGL 2, or when graphics are drawn by the processor instead of a graphics chip. */
export function isWeakGpu(): boolean {
  if (weak !== undefined) return weak
  // ?gpu=force lets tests and reviewers see the full visuals on a machine without a graphics chip
  if (new URLSearchParams(location.search).get('gpu') === 'force') return (weak = false)
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return (weak = true)
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return (weak = /swiftshader|llvmpipe|software|basic render/i.test(name))
  } catch {
    return (weak = true)
  }
}

export function canRun3D(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  return !nav.connection?.saveData && (nav.deviceMemory ?? 8) >= 4 && (nav.hardwareConcurrency ?? 4) >= 4 && !isWeakGpu()
}
