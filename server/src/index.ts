import cors from 'cors';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: '*'
  }
});

const emailToSocketIdMap = new Map<string,string>();
const socketIdToEmailMap = new Map<string, string>();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ message: 'Server is running fine!' });
});

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  socket.on("room:join", (data:{email:string, room:string}) => {
    const {email, room}  = data;
    emailToSocketIdMap.set(email, socket.id);
    socketIdToEmailMap.set(socket.id, email);
    io.to(room).emit('user:joined', {email, id: socket.id});
    socket.join(room);
    io.to(socket.id).emit("room:join", data)
  });

  socket.on("user:call", ({to, offer}) => {
    io.to(to).emit("incoming:call", {from: socket.id, offer})
  })

  socket.on("call:accepted", ({to, ans}) => {
    io.to(to).emit("call:accepted", {from:socket.id, ans})
  })

  socket.on("peer:nego:needed", ({to, offer}) => {
    io.to(to).emit("peer:nego:needed", {from:socket.id, offer})
  });

  socket.on("peer:nego:done", ({to, ans}) => {
    io.to(to).emit("peer:nego:final", {from:socket.id, ans})
  });

  socket.on("call:end", ({to}) => {
    io.to(to).emit("call:ended", {from: socket.id});
  });


  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
