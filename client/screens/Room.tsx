import React, {useCallback, useEffect, useRef, useState} from "react";
import { useSocket } from "../src/context/SocketProvider";
import peer from "../src/service/peer";
import { Mic, MicOff, PhoneOff, Video, VideoOff } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";

type UserJoinedPayload = { email: string; id: string };
type IncomingCallPayload = { from: string; offer: RTCSessionDescriptionInit };
type CallAcceptedPayload = { from: string; ans: RTCSessionDescriptionInit };
type NegotiationNeededPayload = { from: string; offer: RTCSessionDescriptionInit };
type NegotiationFinalPayload = { ans: RTCSessionDescriptionInit };
type EndCallPayload = { from: string };

const RoomPage = () => {
    const socket = useSocket();
    const navigate = useNavigate();
    const peerConnection = peer.peerConnection;
    const [remoteSocketId, setRemoteSocketId] = useState<string | null>(null);
    const [myStream, setMyStream] = useState<MediaStream | null>(null);
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
    const [isMicOn, setIsMicOn] = useState(true);
    const [isCameraOn, setIsCameraOn] = useState(true);
    const [isCallActive, setIsCallActive] = useState(false);
    const myVideoRef = useRef<HTMLVideoElement | null>(null);
    const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
    const hasSentTracksRef = useRef(false);
    const hasInitiatedCallRef = useRef(false);
    const localStreamRef = useRef<MediaStream | null>(null);
    const remoteStreamRef = useRef<MediaStream | null>(null);
    const fallbackRemoteStreamRef = useRef<MediaStream>(new MediaStream());

    const forceShutdownMedia = useCallback(() => {
        const local = localStreamRef.current ?? myStream;
        local?.getTracks().forEach((track) => {
            track.enabled = false;
            track.stop();
        });

        const remote = remoteStreamRef.current ?? remoteStream;
        remote?.getTracks().forEach((track) => {
            track.enabled = false;
            track.stop();
        });

        peerConnection.getSenders().forEach((sender) => {
            if (sender.track) {
                sender.track.enabled = false;
                sender.track.stop();
            }
        });

        peerConnection.getReceivers().forEach((receiver) => {
            if (receiver.track) {
                receiver.track.enabled = false;
                receiver.track.stop();
            }
        });

        peerConnection.getTransceivers().forEach((transceiver) => {
            try {
                transceiver.stop();
            } catch {
                // Some browsers may throw for already-stopped transceivers.
            }
        });

        if (myVideoRef.current) {
            myVideoRef.current.pause();
            myVideoRef.current.srcObject = null;
        }
        if (remoteVideoRef.current) {
            remoteVideoRef.current.pause();
            remoteVideoRef.current.srcObject = null;
        }
    }, [myStream, peerConnection, remoteStream]);

    const getOrCreateStream = useCallback(async () => {
        if (localStreamRef.current) return localStreamRef.current;
        const stream = await navigator.mediaDevices.getUserMedia({audio:true, video:true});
        localStreamRef.current = stream;
        setMyStream(stream);
        setIsMicOn(true);
        setIsCameraOn(true);
        return stream;
    }, []);

    const handleUserJoined = useCallback(({email, id}: UserJoinedPayload) => {
        console.log(`Email ${email} joined room`);
        setRemoteSocketId(id)
    },[]);

    const handleCallUser = useCallback(async () => {
        if (!remoteSocketId) return;
        const stream = await getOrCreateStream();
        if (!hasSentTracksRef.current) {
            for(const track of stream.getTracks()){
                peer.addTrack(track, stream);
            }
            hasSentTracksRef.current = true;
        }
        const offer = await peer.getOffer();
        socket?.emit("user:call", {to: remoteSocketId, offer})
    },[getOrCreateStream, remoteSocketId, socket])

    const handleIncomingCall = useCallback(async ({from, offer}: IncomingCallPayload) => {
        setRemoteSocketId(from);
        const stream = await getOrCreateStream();
        if (!hasSentTracksRef.current) {
            for(const track of stream.getTracks()){
                peer.addTrack(track, stream);
            }
            hasSentTracksRef.current = true;
        }
        console.log(`Incoming call`, from , offer)
        const ans = await peer.getAnswer(offer);
        socket?.emit('call:accepted', {to:from, ans})
        setIsCallActive(true);
    },[getOrCreateStream, socket]);

    const handleNegoNeedIncoming = useCallback(async ({from, offer}: NegotiationNeededPayload) => {
        const ans = await peer.getAnswer(offer);
        socket?.emit("peer:nego:done", {to:from,ans})
    },[socket]);

    const sendStreams = useCallback(() => {
        if (!myStream || hasSentTracksRef.current) return;

        for(const track of myStream.getTracks()){
            peer.addTrack(track, myStream);
        }
        hasSentTracksRef.current = true;
    },[myStream]);

    const handleCallAccepted = useCallback(async ({ans}: CallAcceptedPayload) => {
        await peer.setLocalDescription(ans);
        console.log('Call Accepted');
        setIsCallActive(true);
    },[]);

    const handleNegoNeeded = useCallback(async () => {
       const offer = await peer.getOffer();
       socket?.emit('peer:nego:needed',{offer, to:remoteSocketId})
    },[remoteSocketId, socket]);

    const handleNegoFinal = useCallback(async ({ans}: NegotiationFinalPayload) => {
       await peer.setLocalDescription(ans);
     },[]);

    const cleanupCall = useCallback(() => {
        forceShutdownMedia();
        peer.resetPeerConnection();

        hasSentTracksRef.current = false;
        hasInitiatedCallRef.current = false;
        localStreamRef.current = null;
        remoteStreamRef.current = null;
        fallbackRemoteStreamRef.current = new MediaStream();
        setMyStream(null);
        setRemoteStream(null);
        setIsCallActive(false);
        setIsMicOn(true);
        setIsCameraOn(true);
        setRemoteSocketId(null);
    }, [forceShutdownMedia]);

    const handleRemoteCallEnded = useCallback((_data: EndCallPayload) => {
        forceShutdownMedia();
        peer.resetPeerConnection();

        hasSentTracksRef.current = false;
        hasInitiatedCallRef.current = false;
        remoteStreamRef.current = null;
        fallbackRemoteStreamRef.current = new MediaStream();
        setRemoteStream(null);
        setRemoteSocketId(null);
        setIsCallActive(false);
    }, [forceShutdownMedia]);

    useEffect(() => {
        socket?.on('user:joined', handleUserJoined);
        socket?.on("incoming:call", handleIncomingCall);
        socket?.on("call:accepted", handleCallAccepted);
        socket?.on("peer:nego:needed", handleNegoNeedIncoming);
        socket?.on('peer:nego:final', handleNegoFinal);
        socket?.on('call:ended', handleRemoteCallEnded);
        return () => {
            socket?.off('user:joined')
            socket?.off("incoming:call")
            socket?.off("call:accepted")
            socket?.off("peer:nego:needed")
            socket?.off("peer:nego:final")
            socket?.off("call:ended")
        }
    },[socket, handleUserJoined, handleIncomingCall, handleCallAccepted, handleNegoNeedIncoming, handleNegoFinal, handleRemoteCallEnded]);

    useEffect(() =>{
        peerConnection.addEventListener('negotiationneeded', handleNegoNeeded);
        return () => {
            peerConnection.removeEventListener("negotiationneeded", handleNegoNeeded);
        }
    },[handleNegoNeeded, peerConnection])

    useEffect(() =>{
        const handleTrack = (ev: RTCTrackEvent) => {
            const [stream] = ev.streams;
            if (stream) {
                remoteStreamRef.current = stream;
                setRemoteStream(stream);
                return;
            }

            // Some browsers dispatch track without ev.streams; build one manually.
            const fallbackStream = fallbackRemoteStreamRef.current;
            const alreadyAdded = fallbackStream.getTracks().some((track) => track.id === ev.track.id);
            if (!alreadyAdded) {
                fallbackStream.addTrack(ev.track);
            }
            remoteStreamRef.current = fallbackStream;
            setRemoteStream(new MediaStream(fallbackStream.getTracks()));
        };

        peerConnection.addEventListener('track', handleTrack);
        return () => {
            peerConnection.removeEventListener('track', handleTrack);
        };
    },[peerConnection]);

    useEffect(() => {
        if (myVideoRef.current && myStream) {
            myVideoRef.current.srcObject = myStream;
        }
        localStreamRef.current = myStream;
    }, [myStream]);

    useEffect(() => {
        if (remoteVideoRef.current && remoteStream) {
            remoteVideoRef.current.srcObject = remoteStream;
            remoteVideoRef.current.play().catch(() => {
                // Autoplay can be blocked until user gesture in some browsers.
            });
            setIsCallActive(true);
        }
        remoteStreamRef.current = remoteStream;
    }, [remoteStream]);

    useEffect(() => {
        if (myStream) {
            hasSentTracksRef.current = false;
        }
    }, [myStream]);

    useEffect(() => {
        if (myStream && remoteSocketId) {
            sendStreams();
        }
    }, [myStream, remoteSocketId, sendStreams]);

    useEffect(() => {
        if (!remoteSocketId || hasInitiatedCallRef.current) return;

        hasInitiatedCallRef.current = true;
        handleCallUser().catch((error) => {
            hasInitiatedCallRef.current = false;
            console.error("Auto call failed", error);
        });
    }, [handleCallUser, remoteSocketId]);

    const toggleMic = useCallback(() => {
        if (!myStream) return;

        const nextMicState = !isMicOn;
        myStream.getAudioTracks().forEach((track) => {
            track.enabled = nextMicState;
        });
        setIsMicOn(nextMicState);
    }, [isMicOn, myStream]);

    const toggleCamera = useCallback(() => {
        if (!myStream) return;

        const nextCameraState = !isCameraOn;
        myStream.getVideoTracks().forEach((track) => {
            track.enabled = nextCameraState;
        });
        setIsCameraOn(nextCameraState);
    }, [isCameraOn, myStream]);

    const handleEndCall = useCallback(() => {
        if (remoteSocketId) {
            socket?.emit("call:end", { to: remoteSocketId });
        }
        forceShutdownMedia();
        cleanupCall();
        navigate({ to: "/" });
    }, [cleanupCall, forceShutdownMedia, navigate, remoteSocketId, socket]);

    useEffect(() => {
        return () => {
            localStreamRef.current?.getTracks().forEach((track) => track.stop());
            remoteStreamRef.current?.getTracks().forEach((track) => track.stop());
        };
    }, []);

    return(
        <div className="room-page">
            <header className="room-topbar">
                <div>
                    <h1 className="room-title">Meeting Room</h1>
                    <p className="room-status">{remoteSocketId ? "Connected" : "Waiting for participant..."}</p>
                </div>
                <span className={`room-badge ${remoteSocketId ? "online" : "offline"}`}>
                    {remoteSocketId ? "Live" : "Idle"}
                </span>
            </header>

            <section className="room-stage">
                {remoteStream ? (
                    <video
                        ref={(videoElement) => {
                            remoteVideoRef.current = videoElement;
                            if (videoElement && remoteStream) {
                                videoElement.srcObject = remoteStream;
                                videoElement.play().catch(() => {
                                    // Ignore autoplay policy rejection.
                                });
                            }
                        }}
                        autoPlay
                        playsInline
                        muted
                        onLoadedMetadata={(event) => {
                            event.currentTarget.play().catch(() => {
                                // Ignore autoplay policy rejection.
                            });
                        }}
                        className="room-remote-video"
                    />
                ) : (
                    <div className="room-placeholder">
                        <p>No remote video yet</p>
                    </div>
                )}

                <div className="room-self-view">
                    {myStream ? (
                        <video
                            ref={(videoElement) => {
                                myVideoRef.current = videoElement;
                                if (videoElement && myStream) {
                                    videoElement.srcObject = myStream;
                                }
                            }}
                            autoPlay
                            muted
                            playsInline
                            className="room-local-video"
                        />
                    ) : (
                        <div className="room-local-empty">Camera off</div>
                    )}
                </div>
            </section>

            <footer className="room-controls">
                <button
                    type="button"
                    className={`room-icon-btn ${isMicOn ? "" : "off"}`}
                    onClick={toggleMic}
                    disabled={!myStream}
                    aria-label={isMicOn ? "Turn off microphone" : "Turn on microphone"}
                    title={isMicOn ? "Mic on" : "Mic off"}
                >
                    {isMicOn ? <Mic size={18} /> : <MicOff size={18} />}
                </button>
                <button
                    type="button"
                    className={`room-icon-btn ${isCameraOn ? "" : "off"}`}
                    onClick={toggleCamera}
                    disabled={!myStream}
                    aria-label={isCameraOn ? "Turn off camera" : "Turn on camera"}
                    title={isCameraOn ? "Camera on" : "Camera off"}
                >
                    {isCameraOn ? <Video size={18} /> : <VideoOff size={18} />}
                </button>
                <button
                    type="button"
                    className="room-btn room-btn-danger"
                    onClick={handleEndCall}
                    disabled={!isCallActive && !myStream}
                    aria-label="End call"
                    title="End call"
                >
                    <PhoneOff size={16} />
                    End
                </button>
            </footer>
        </div>
    )
}

export default RoomPage