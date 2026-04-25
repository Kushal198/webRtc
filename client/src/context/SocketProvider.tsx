import { createContext, useContext, useMemo, ReactNode } from "react";
import {io, Socket} from 'socket.io-client';

//1. Define socket type
type SocketType = Socket | null;

// 2. Create context with type
const SocketContext = createContext<SocketType>(null);

// 3. Hook with safe return type
export const useSocket = ():SocketType => {
    return useContext(SocketContext);
}

//4. Provider props type
type SocketProviderProps = {
    children: ReactNode;
}

export const SocketProvider = (props:SocketProviderProps) => {
    const socket = useMemo(() => io('localhost:4000'), []);
    return (
        <SocketContext.Provider value={socket}>
            {props.children}
        </SocketContext.Provider>
    )
}