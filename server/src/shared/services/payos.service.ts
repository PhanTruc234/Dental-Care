import { PayOS } from '@payos/node';
import { env } from "../configs/dotenv.js";
export const payos = new PayOS({
    clientId: env.PAYOS_CLIENT_ID,
    apiKey: env.PAYOS_API_KEY,
    checksumKey: env.PAYOS_CHECKSUM_KEY,
});

export type CreateLinkArgs = {
    orderCode: number;
    amount: number;
    description: string;
    expiredAt: number;
};

export const createPayosLink = async (args: CreateLinkArgs) =>
    payos.paymentRequests.create({
        orderCode: args.orderCode,
        amount: args.amount,
        description: args.description.slice(0, 25),
        returnUrl: env.PAYOS_RETURN_URL,
        cancelUrl: env.PAYOS_CANCEL_URL,
        expiredAt: args.expiredAt,
    });

export const verifyPayosWebhook = (body: unknown) =>
    payos.webhooks.verify(body as any);