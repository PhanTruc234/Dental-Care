import { Request } from 'express';
import rateLimit, { ipKeyGenerator, Options } from 'express-rate-limit';
// import RedisStore from 'rate-limit-redis'; // Bật lên khi deploy Production

const commonConfig: Partial<Options> = {
    statusCode: 429,
    standardHeaders: true,
    legacyHeaders: false,
    // store: new RedisStore({ ... }) // Nên dùng Redis trên Production
};

export const globalLimiter = rateLimit({
    ...commonConfig,
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: 'Quá nhiều request từ IP này, vui lòng thử lại sau 15 phút' },
});

export const authLimiter = rateLimit({
    ...commonConfig,
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    message: { message: 'Quá nhiều lần đăng nhập thất bại, thử lại sau 15 phút' },
});
export const refreshLimiter = rateLimit({
    ...commonConfig,
    windowMs: 15 * 60 * 1000,
    max: 30,
    skipSuccessfulRequests: true,
    message: { message: 'Quá nhiều lần làm mới phiên thất bại, vui lòng đăng nhập lại' },
});

export const createLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 1000,
    max: 30,
    message: { message: 'Quá nhiều request tạo tài nguyên, thử lại sau 1 phút' },
});

// Đặt lịch guest là endpoint CÔNG KHAI (không đăng nhập) nên siết chặt hơn.
export const guestBookingLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: { message: 'Bạn đã đặt lịch quá nhiều lần, vui lòng thử lại sau 1 giờ' },
});

export const emailLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: { message: 'Bạn đã yêu cầu gửi email quá nhiều lần, thử lại sau 1 giờ' },
});

export const userActionLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 1000,
    max: 10,
    keyGenerator: (req: Request): string => {
        const userId = req.user?.id;
        if (userId) return userId.toString();
        return ipKeyGenerator(req.ip ?? "unknown-ip");
    },
    message: { message: 'Thao tác quá nhanh, vui lòng chờ' },
});