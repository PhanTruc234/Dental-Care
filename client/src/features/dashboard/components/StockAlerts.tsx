import { AlertTriangle, Clock } from 'lucide-react'
import { useLowStock } from '@/features/inventory/hooks/useLowStock'
import { useNearExpiry } from '@/features/inventory/hooks/useNearExpiry'

export function StockAlerts() {
    const low = useLowStock()
    const near = useNearExpiry(30)
    const lowList = low.data ?? []
    const nearList = near.data ?? []

    return (
        <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border bg-card p-4">
                <div className="mb-1 flex items-center gap-2 font-semibold text-amber-600">
                    <AlertTriangle className="size-4" /> Thuốc sắp hết ({lowList.length})
                </div>
                <div className="truncate text-sm text-muted-foreground">
                    {lowList.length === 0 ? 'Không có.' : lowList.slice(0, 3).map((m) => m.name).join(', ') + (lowList.length > 3 ? '…' : '')}
                </div>
            </div>
            <div className="rounded-xl border bg-card p-4">
                <div className="mb-1 flex items-center gap-2 font-semibold text-red-500">
                    <Clock className="size-4" /> Lô sắp hết hạn ≤30 ngày ({nearList.length})
                </div>
                <div className="truncate text-sm text-muted-foreground">
                    {nearList.length === 0 ? 'Không có.' : nearList.slice(0, 3).map((b) => `${b.medicineName} (lô ${b.lotNumber})`).join(', ') + (nearList.length > 3 ? '…' : '')}
                </div>
            </div>
        </div>
    )
}