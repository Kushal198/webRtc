import App from './App';
import{
    createRouter,
    createRoute,
    createRootRoute
} from '@tanstack/react-router';
import LobbyScreen from '../screens/Lobby';
import RoomPage from '../screens/Room';

// 1. Root route (this replaces App wrapper)
const rootRoute = createRootRoute({
    component: App,
});

//2. Child route (example page)
const homeRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: LobbyScreen,
})


const roomRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/room/$roomId',
    component: RoomPage
})
//3. Build route tree
const routeTree = rootRoute.addChildren([homeRoute, roomRoute]);

//4. Create router
export const router = createRouter({
    routeTree,
})