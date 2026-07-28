-- This is an empty migration.
ALTER TABLE medicine_batches
  ADD CONSTRAINT chk_qty_remaining_nonneg CHECK (quantity_remaining >= 0);

ALTER TABLE stock_transactions
  ADD CONSTRAINT chk_stock_qty_positive CHECK (quantity > 0);