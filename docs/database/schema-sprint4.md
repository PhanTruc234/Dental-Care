# Schema Sprint 4 - Treatment

Sprint này thêm hồ sơ điều trị, dịch vụ điều trị, đơn thuốc và tệp y tế.

## Bảng Chính

| Bảng | Dùng để làm gì | Field quan trọng |
| --- | --- | --- |
| `treatment_records` | Hồ sơ điều trị | patientId, dentistId, appointmentId, status, diagnosis, treatmentPlan |
| `treatment_items` | Dịch vụ trong hồ sơ | serviceId, serviceName, serviceCode, quantity, unitPrice |
| `prescriptions` | Thuốc kê | medicineId, medicineName, medicineCode, quantity, dosage |
| `medical_attachments` | File y tế | treatmentRecordId, type, fileName, fileUrl |

## Quan Hệ

```txt
Patient 1--n TreatmentRecord
Staff(DENTIST) 1--n TreatmentRecord
Appointment 1--0..1 TreatmentRecord
TreatmentRecord 1--n TreatmentItem
TreatmentRecord 1--n Prescription
TreatmentRecord 1--n MedicalAttachment
```

## Kết Quả Sprint

- Bác sĩ tạo hồ sơ DRAFT.
- Dịch vụ và thuốc được snapshot vào hồ sơ.
- Hồ sơ FINALIZED bị khóa.
- Attachment lưu metadata trong DB, file lưu ở storage.
