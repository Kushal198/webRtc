import React, {useCallback, useEffect} from "react";
import { useSocket } from "../src/context/SocketProvider";

const RoomPage = () => {
    const socket = useSocket();

    const handleUserJoined = useCallback(({email, id}:{email:string, id:string}) => {
        console.log(`Email ${email} joined room`)
    },[]);

    useEffect(() => {
        socket?.on('user:joined', handleUserJoined);
        return () => {
            socket?.off('user:joined')
        }
    },[socket, handleUserJoined])
    return(
        <div>
            <h1>Room Page</h1>
        </div>
    )
}

export default RoomPage