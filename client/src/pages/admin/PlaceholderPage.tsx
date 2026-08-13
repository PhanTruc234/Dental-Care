export default function PlaceholderPage({ title }: { title: string }) {
    return (
        <div className="space-y-2">
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-sm text-muted-foreground">Trang đang được xây dựng…</p>
        </div>
    )
}