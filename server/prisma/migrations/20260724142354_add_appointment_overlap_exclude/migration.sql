-- btree_gist: cho phép dùng '=' trên uuid trong ràng buộc GIST
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- timestamptz + interval được Postgres đánh dấu STABLE (không IMMUTABLE) nên không
-- dùng trực tiếp trong biểu thức index GIST được. Bọc trong một hàm khai IMMUTABLE:
-- cộng PHÚT vào timestamptz là tất định (interval chỉ có phần thời gian, không dính
-- DST/tháng), nên khai IMMUTABLE là an toàn.
CREATE OR REPLACE FUNCTION appointment_range(scheduled_at timestamptz, duration_min int)
RETURNS tstzrange
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT tstzrange(scheduled_at, scheduled_at + make_interval(mins => duration_min));
$$;

-- Chặn hai lịch hẹn của CÙNG bác sĩ đè khung giờ nhau.
-- Lịch đã huỷ / không đến được loại khỏi ràng buộc (slot đó giải phóng).
-- tstzrange '[)' end-exclusive: lịch liền kề (cái này kết thúc đúng lúc cái kia
-- bắt đầu) KHÔNG bị coi là trùng.
ALTER TABLE appointments
    ADD CONSTRAINT appointments_no_overlap
    EXCLUDE USING gist (
        dentist_id WITH =,
        appointment_range(scheduled_at, duration) WITH &&
    )
    WHERE (status NOT IN ('CANCELLED', 'NO_SHOW'));
