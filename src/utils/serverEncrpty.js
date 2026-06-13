import JSEncrypt from 'jsencrypt'

const serverPublicKey = import.meta.env.VITE_APP_SERVER_PUBLIC_KEY
const clientPrivateKey = import.meta.env.VITE_APP_CLIENT_PRIVATE_KEY

export function encryptClient(data) {
    var jse = new JSEncrypt()
    jse.setPublicKey(serverPublicKey)
    return jse.encrypt(data)
}

export function decryptServer(data) {
    let jse = new JSEncrypt();
    // 私钥
    jse.setPrivateKey(clientPrivateKey)
    return jse.decrypt(data);
}