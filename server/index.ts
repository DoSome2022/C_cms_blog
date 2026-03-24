import { aboutUsRouter } from "./routers/aboutus";
import { authRouter } from "./routers/auth";
import { bannerRouter } from "./routers/banner";
import { MRpostRouter } from "./routers/mrpost";
import { postRouter } from "./routers/post";
import { roomTypeRouter } from "./routers/roomtype";
import { serviceContentRouter } from "./routers/servicecontent";
import { userRouter } from "./routers/user";
import { createCallerFactory, router } from "./trpc";

export const appRouter = router({
    user: userRouter,
    post: postRouter,
    MRpost: MRpostRouter,
    roomtype: roomTypeRouter,
    aboutUs: aboutUsRouter,
    banner: bannerRouter,
    serviceContent: serviceContentRouter,
    Auth: authRouter,
});


export type AppRouter = typeof appRouter;


export const createCaller = createCallerFactory(appRouter);