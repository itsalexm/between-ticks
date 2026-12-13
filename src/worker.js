// Static files come from ./public. The MP4s are over the 25 MiB static asset limit, so they live
// in R2 and are streamed from here with byte-range support. Any *.mp4 path is looked up in R2,
// so a new edition (e.g. wide-voice.mp4) only needs uploading, not a code change.
export default {
  async fetch(request, env) {
    const key = new URL(request.url).pathname.slice(1)
    if (!/^[a-z0-9-]+\.mp4$/.test(key)) return env.ASSETS.fetch(request)
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } })
    }

    const object = request.method === 'HEAD'
      ? await env.MEDIA.head(key)
      : await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers })
    if (!object) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } })

    const headers = new Headers()
    headers.set('content-type', 'video/mp4')
    headers.set('etag', object.httpEtag)
    headers.set('accept-ranges', 'bytes')
    // Revalidate every time: editions replace files under the same names.
    headers.set('cache-control', 'no-cache')

    if (request.method === 'HEAD') {
      headers.set('content-length', object.size)
      return new Response(null, { headers })
    }
    if (!('body' in object)) return new Response(null, { status: 304, headers })

    const r = object.range
    if (r && request.headers.has('range')) {
      const start = r.suffix !== undefined ? object.size - r.suffix : (r.offset ?? 0)
      const end = r.length !== undefined ? start + r.length - 1 : object.size - 1
      headers.set('content-range', `bytes ${start}-${end}/${object.size}`)
      headers.set('content-length', end - start + 1)
      return new Response(object.body, { status: 206, headers })
    }
    headers.set('content-length', object.size)
    return new Response(object.body, { headers })
  },
}
