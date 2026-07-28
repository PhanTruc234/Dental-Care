import { Request, Response } from "express";
import { handleAsync } from "../../shared/utils/handleAsync.js";
import { AdjustStockBody, ExportStockBody, ImportBatchBody, MedicineIdParams, NearExpiryQuery, StockTransactionsQuery } from "./inventory.schema.js";
import * as inv from "../inventory/inventory.service.js"
import { requestContext } from "../../shared/utils/request-context.js";
import { created, ok } from "../../shared/utils/response.js";
export const importBatch = handleAsync(async (req: Request<unknown, unknown, ImportBatchBody>, res: Response) => {
    const { message, batch } = await inv.importBatch(req.user!.id, req.body, requestContext(req))
    created(res, batch, message);
})
export const exportStock = handleAsync(async (req: Request<unknown, unknown, ExportStockBody>, res: Response) => {
    const { result, message } = await inv.exportStock(req.user!.id, req.body, requestContext(req))
    ok(res, result, message);
})
export const adjustStock = handleAsync(async (req: Request<unknown, unknown, AdjustStockBody>, res: Response) => {
    const { batch, message } = await inv.adjustStock(req.user!.id, req.body, requestContext(req))
    ok(res, batch, message)
})
export const listLowStock = handleAsync(async (_req: Request, res: Response) => {
    ok(res, await inv.listLowStock());
})
export const listNearExpiry = handleAsync(async (req: Request<unknown, unknown, unknown, NearExpiryQuery>, res: Response) => {
    ok(res, await inv.listNearExpiry(req.query))
})
export const getMedicineStock = handleAsync(async (req: Request<MedicineIdParams>, res: Response) => {
    ok(res, await inv.getMedicineStock(req.params))
})
export const listStockTransactions = handleAsync(async (req: Request<unknown, unknown, unknown, StockTransactionsQuery>, res: Response) => {
    ok(res, await inv.listStockTransactions(req.query))
}) 
