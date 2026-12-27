// Read the same signed channel as the Android app. Only the public signing key is needed.
const channel = 'https://mingxin-media-prod.oss-cn-hangzhou.aliyuncs.com/little-trail/android/'
const publicKey = 'MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAsrgxban/06PKftzvtzkMf0hW6LmgATOXLF8o6t/6y34uncukAY0TttrZfJKJ3UH0YI6YfnPARu9zW28/fVffta/tGPITKCf2eL2yu+ciq43qhKMHl8tqfqEYI2QuwCqqYW4VvZJr9/jVN3NjxZZsNEKcfSXVJUC5XBMxXuDeNEEVkBLhZzidTFH3kATPXGl2Zz4gfBkuY6C12WjQOsgRLtg8VQ+ENmwvPBICoNZk8cC/UN1NpOPE8I1/4yh2Dkti2Asf4uditc6T5UkDkPFS6kvOkI07YP6turvzf0Bdk3EzFGeUTTWy/QqPyrAXcHfmWNbnbSuTiDIxcZESPS0Sz2+K4JdW28VuNKvdS3g2Fo9s3hh7LN20RuqJNhzQALRnF1lvwmUwjgAXgJc7GQ0grOZrgxwcc9c8otKATFHUE+Nje/BtUqI0jEaOaocSwdlPDaF9kjoHJRRGRVVtLYnmD8TFgVmFnWNnnx/aPiRJZ3E3p54SNYzYpK8ivlRdvEIdAgMBAAE='
const decode = value => Uint8Array.from(atob(value), char => char.charCodeAt(0))
const headers = { 'Cache-Control': 'no-store' }

export async function onRequestGet() {
  let stage = 'fetch'
  try {
    const response = await fetch(channel + 'cloud-v1.json?t=' + Date.now())
    stage = 'manifest-' + response.status
    if (!response.ok) throw Error('Channel unavailable')
    const envelope = await response.text()
    if (envelope.length > 32768) throw Error('Invalid channel size')
    const { payload, signature } = JSON.parse(envelope)
    stage = 'signature'
    const algorithm = 'RSASSA-PKCS1-v1_5'
    const key = await crypto.subtle.importKey('spki', decode(publicKey),
      { name: algorithm, hash: 'SHA-256' }, false, ['verify'])
    const data = decode(payload)
    if (!await crypto.subtle.verify(algorithm, key, decode(signature), data)) throw Error('Bad signature')
    stage = 'metadata'
    const release = JSON.parse(new TextDecoder().decode(data))
    const { versionName, versionCode, apk } = release
    if (release.channel !== 'cloud-v1' || release.package !== 'com.shangjiehaoke.yidu' ||
        !Number.isSafeInteger(versionCode) || versionCode < 14 || !/^\d+(\.\d+)+$/.test(versionName) ||
        !Number.isSafeInteger(apk.bytes) || apk.bytes < 1 || apk.bytes > 250000000 ||
        !/^[a-f0-9]{64}$/.test(apk.sha256) ||
        apk.file !== 'Little-Trail-' + versionName + '-cloud-' + apk.sha256.slice(0,16) + '.apk') {
      throw Error('Unexpected package')
    }
    return Response.json({ versionName, versionCode, apk }, { headers })
  } catch {
    return Response.json({ error: 'Release unavailable', stage }, { status: 503, headers })
  }
}
