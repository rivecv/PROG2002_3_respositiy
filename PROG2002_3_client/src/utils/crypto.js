// 简单的位置信息加密解密工具

// 简单的混淆密钥（在实际项目中应该从环境变量获取）
const SECRET_KEY = 'charity_app_position_2024'

/**
 * 简单的字符串加密
 * @param {string} text - 要加密的文本
 * @returns {string} 加密后的文本
 */
export function encrypt(text) {
  if (!text) return ''

  try {
    // 使用 Base64 编码 + 简单的字符移位
    const encoded = btoa(encodeURIComponent(text))
    let encrypted = ''

    for (let i = 0; i < encoded.length; i++) {
      const charCode = encoded.charCodeAt(i)
      const keyChar = SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      encrypted += String.fromCharCode((charCode + keyChar) % 128)
    }

    // 再次 Base64 编码以获得安全的 URL 字符串
    return btoa(encrypted).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
  } catch (error) {
    console.error('Encryption error:', error)
    return ''
  }
}

/**
 * 简单的字符串解密
 * @param {string} encryptedText - 要解密的文本
 * @returns {string} 解密后的文本
 */
export function decrypt(encryptedText) {
  if (!encryptedText) return ''

  try {
    // 恢复 Base64 编码格式
    let base64 = encryptedText.replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) {
      base64 += '='
    }

    const decoded = atob(base64)
    let decrypted = ''

    for (let i = 0; i < decoded.length; i++) {
      const charCode = decoded.charCodeAt(i)
      const keyChar = SECRET_KEY.charCodeAt(i % SECRET_KEY.length)
      decrypted += String.fromCharCode((charCode - keyChar + 128) % 128)
    }

    // 解码最终的文本
    return decodeURIComponent(atob(decrypted))
  } catch (error) {
    console.error('Decryption error:', error)
    return ''
  }
}

/**
 * 加密位置对象
 * @param {Object} position - 位置对象 {x, y, width, height}
 * @returns {string} 加密后的字符串
 */
export function encryptPosition(position) {
  if (!position) {
    console.warn('encryptPosition: No position provided')
    return ''
  }

  console.log('encryptPosition: Input position:', position)

  const positionString = JSON.stringify(position)
  console.log('encryptPosition: Stringified position:', positionString)

  const encrypted = encrypt(positionString)
  console.log('encryptPosition: Encrypted result:', encrypted)

  return encrypted
}

/**
 * 解密位置对象
 * @param {string} encryptedPosition - 加密的位置字符串
 * @returns {Object} 位置对象 {x, y, width, height}
 */
export function decryptPosition(encryptedPosition) {
  if (!encryptedPosition) {
    console.warn('decryptPosition: No encrypted position provided')
    return { x: 0, y: 0, width: 0, height: 0 }
  }

  console.log('decryptPosition: Input encrypted position:', encryptedPosition)

  try {
    const positionString = decrypt(encryptedPosition)
    console.log('decryptPosition: Decrypted string:', positionString)

    const position = JSON.parse(positionString)
    console.log('decryptPosition: Parsed position:', position)

    // 验证位置对象的格式
    if (typeof position === 'object' &&
        typeof position.x === 'number' &&
        typeof position.y === 'number' &&
        typeof position.width === 'number' &&
        typeof position.height === 'number') {
      console.log('decryptPosition: Position validation passed')
      return position
    }

    console.warn('decryptPosition: Invalid position format, returning default')
    return { x: 0, y: 0, width: 0, height: 0 }
  } catch (error) {
    console.error('decryptPosition: Error decrypting position:', error)
    console.error('decryptPosition: Error details:', error.message)
    return { x: 0, y: 0, width: 0, height: 0 }
  }
}