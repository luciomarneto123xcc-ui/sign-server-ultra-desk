import { SignalingClient, type SignalingMessage } from './signaling'

export class ConnectionManager {
    private peerConnection: RTCPeerConnection | null = null
    private signaling: SignalingClient
    private myId: string = ''
    private remoteId: string = ''
    private localStream: MediaStream | null = null

    constructor() {
        this.signaling = SignalingClient.getInstance()
    }

    init(id: string) {
        this.myId = id
        this.signaling.init(id)
        this.signaling.onMessage(this.handleSignalingMessage.bind(this))
    }

    private createPeerConnection() {
        const pc = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        })

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                this.signaling.send({
                    type: 'candidate',
                    from: this.myId,
                    to: this.remoteId,
                    data: event.candidate
                })
            }
        }

        pc.ontrack = (event) => {
            console.log('[WebRTC] Received remote stream')
            // Emission of event for UI to attach stream
            window.dispatchEvent(new CustomEvent('remote-stream', { detail: event.streams[0] }))
        }

        this.peerConnection = pc
        return pc
    }

    async connect(remoteId: string) {
        this.remoteId = remoteId
        const pc = this.createPeerConnection()

        // Screen Share logic
        try {
            const sources = await window.electronAPI.getSources()
            // In a real app, show a picker. Here we take the first 'screen' or 'window'
            const source = sources[0]

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    mandatory: {
                        chromeMediaSource: 'desktop',
                        chromeMediaSourceId: source.id,
                    }
                } as any
            })

            stream.getTracks().forEach(track => pc.addTrack(track, stream))
            this.localStream = stream

            const offer = await pc.createOffer()
            await pc.setLocalDescription(offer)

            this.signaling.send({
                type: 'offer',
                from: this.myId,
                to: this.remoteId,
                data: offer
            })
        } catch (e) {
            console.error('Failed to get screen stream', e)
        }
    }

    private async handleSignalingMessage(msg: SignalingMessage) {
        switch (msg.type) {
            case 'offer':
                await this.handleOffer(msg)
                break
            case 'answer':
                await this.handleAnswer(msg)
                break
            case 'candidate':
                await this.handleCandidate(msg)
                break
        }
    }

    private async handleOffer(msg: SignalingMessage) {
        this.remoteId = msg.from
        const pc = this.createPeerConnection()
        await pc.setRemoteDescription(new RTCSessionDescription(msg.data))

        const answer = await pc.createAnswer()
        await pc.setLocalDescription(answer)

        this.signaling.send({
            type: 'answer',
            from: this.myId,
            to: this.remoteId,
            data: answer
        })
    }

    private async handleAnswer(msg: SignalingMessage) {
        if (this.peerConnection) {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(msg.data))
        }
    }

    private async handleCandidate(msg: SignalingMessage) {
        if (this.peerConnection) {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(msg.data))
        }
    }
}

export const connectionManager = new ConnectionManager()
