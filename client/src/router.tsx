import App from './App';
import{
    createRouter,
    createRoute,
    createRootRoute
} from '@tanstack/react-router';
import LobbyScreen from '../screens/Lobby';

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

//3. Build route tree
const routeTree = rootRoute.addChildren([homeRoute]);

//4. Create router
export const router = createRouter({
    routeTree,
})