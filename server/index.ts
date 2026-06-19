import { aboutPostRouter } from "./routers/about-post";
import { aboutUsRouter } from "./routers/aboutus";
import { authRouter } from "./routers/auth";
import { bannerRouter } from "./routers/banner";
import { invoiceRouter } from "./routers/invoice";
import { laborTypeRouter } from "./routers/labortype";
import { MRpostRouter } from "./routers/mrpost";
import { postRouter } from "./routers/post";
import { projectRouter } from "./routers/project";
import { quotationRouter } from "./routers/quotation";
import { receiptRouter } from "./routers/receipt";
import { roomTypeRouter } from "./routers/roomtype";
import { serviceContentRouter } from "./routers/servicecontent";
import { serviceTypeRouter } from "./routers/servicetype";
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
    quotation: quotationRouter,
    serviceType: serviceTypeRouter,
    laborType: laborTypeRouter,
    project:projectRouter,
    aboutPost:aboutPostRouter,
    invoice: invoiceRouter,
    receipt: receiptRouter,
});


export type AppRouter = typeof appRouter;


export const createCaller = createCallerFactory(appRouter);