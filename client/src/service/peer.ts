class PeerService {
    private peer: RTCPeerConnection;
    private readonly configuration: RTCConfiguration;

    constructor() {
        this.configuration = {
            iceServers:[{
                urls:[
                    'stun:stun.l.google.com:19302',
                    'stun:global.stun.twilio.com:3478'
                ]
            }]
        };
        this.peer = new RTCPeerConnection(this.configuration);
    }

    get peerConnection(): RTCPeerConnection {
        return this.peer;
    }

    addTrack(track: MediaStreamTrack, stream: MediaStream) {
        const alreadyAttached = this.peer
            .getSenders()
            .some((sender) => sender.track?.id === track.id);

        if (alreadyAttached) return;
        this.peer.addTrack(track, stream);
    }

    resetPeerConnection() {
        this.peer.close();
        this.peer = new RTCPeerConnection(this.configuration);
    }

    async getAnswer(offer: RTCSessionDescriptionInit): Promise<RTCSessionDescriptionInit> {
        await this.peer.setRemoteDescription(offer);
        const ans = await this.peer.createAnswer();
        await this.peer.setLocalDescription(new RTCSessionDescription(ans));
        return ans;
    }

    async setLocalDescription(ans: RTCSessionDescriptionInit): Promise<void> {
        await this.peer.setRemoteDescription(new RTCSessionDescription(ans));
    }

    async getOffer(): Promise<RTCSessionDescriptionInit> {
        const offer = await this.peer.createOffer();
        await this.peer.setLocalDescription(new RTCSessionDescription(offer));
        return offer;
    }
}

export default new PeerService();