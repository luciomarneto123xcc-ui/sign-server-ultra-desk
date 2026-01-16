export interface SignalingMessage {
    type: 'offer' | 'answer' | 'candidate' | 'request-access' | 'access-granted' | 'access-denied' | 'register'
    from: string
    to: string
    data?: any
    id?: string // For registration
}

export class SignalingClient {
    private static instance: SignalingClient
    private ws: WebSocket | null = null
    private myId: string = ''
    private onMessageCallback: ((msg: SignalingMessage) => void) | null = null

    private constructor() { }

    static getInstance() {
        if (!SignalingClient.instance) {
            SignalingClient.instance = new SignalingClient()
        }
        return SignalingClient.instance
    }

    init(id: string) {
        this.myId = id
        // Connect to signaling server
        this.ws = new WebSocket('ws://localhost:8080')

        this.ws.onopen = () => {
            console.log('[Signaling] Connected to server')
            // Register this client
            this.send({
                type: 'register',
                from: this.myId,
                to: 'server',
                id: this.myId
            })
        }

        this.ws.onmessage = (event) => {
            try {
                const msg = JSON.parse(event.data) as SignalingMessage
                if (this.onMessageCallback) {
                    this.onMessageCallback(msg)
                }
            } catch (e) {
                console.error('[Signaling] Error parsing message', e)
            }
        }

        this.ws.onclose = () => {
            console.log('[Signaling] Connection closed. Retrying in 3s...')
            setTimeout(() => this.init(id), 3000)
        }

        this.ws.onerror = (err) => {
            console.error('[Signaling] WebSocket error', err)
        }
    }

    send(msg: SignalingMessage) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            console.log('[Signaling] Sending:', msg.type, 'to:', msg.to)
            this.ws.send(JSON.stringify(msg))
        } else {
            console.warn('[Signaling] Cannot send: WebSocket not open')
        }
    }

    onMessage(callback: (msg: SignalingMessage) => void) {
        this.onMessageCallback = callback
    }
}
