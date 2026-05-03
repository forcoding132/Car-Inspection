import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bookingsRouter from "./bookings";
import paymentsRouter from "./payments";
import packagesRouter from "./packages";
import inspectionsRouter from "./inspections";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/bookings", bookingsRouter);
router.use("/payments", paymentsRouter);
router.use("/packages", packagesRouter);
router.use("/inspections", inspectionsRouter);
router.use("/admin", adminRouter);

export default router;
