-- This is an empty migration.
-- 1 trong 2 cột name phải non-null đúng theo item_type
ALTER TABLE invoice_items ADD CONSTRAINT invoice_item_type_cols CHECK (
  (item_type = 'SERVICE'  AND service_name  IS NOT NULL AND medicine_name IS NULL) OR
  (item_type = 'MEDICINE' AND medicine_name IS NOT NULL AND service_name  IS NULL)
);

-- chống tiền âm / hoá đơn lệch (backstop)
ALTER TABLE invoice_items ADD CONSTRAINT invoice_item_qty_pos  CHECK (quantity > 0);
ALTER TABLE invoice_items ADD CONSTRAINT invoice_item_price_nn CHECK (unit_price >= 0 AND subtotal >= 0);
ALTER TABLE invoices      ADD CONSTRAINT invoice_amount_nn     CHECK (total_amount >= 0 AND discount >= 0 AND final_amount >= 0);
ALTER TABLE payments      ADD CONSTRAINT payment_amount_pos    CHECK (amount > 0);

-- khởi tạo bộ đếm cho năm hiện tại
INSERT INTO invoice_counters (year, last_no) VALUES (EXTRACT(YEAR FROM now())::int, 0)
  ON CONFLICT (year) DO NOTHING;