import type { ComponentType, SVGProps } from 'react'
import { BookingForm } from '@/features/booking'
import {
  ShieldCheck, Clock, CalendarCheck, Tag, Headphones, Check, ArrowRight,
  Star, Stethoscope, Sparkles, Smile, Award, Users, UserCheck,
} from 'lucide-react'
import bannerDentalCare from "@/assets/banner-dental-care.webp";
import examinationService from "@/assets/kham-tu-van.webp"
import implantService from "@/assets/Implant.webp";
import braceService from "@/assets/nien-rang.webp"
import teethWhiteningService from "@/assets/tay-trang-rang.webp";
import treamentService from "@/assets/dieu-trị.webp"
type Icon = ComponentType<SVGProps<SVGSVGElement>>
function Photo({ src, alt, icon: Icon, className = '', eager = false }: { src: string; alt: string; icon: Icon; className?: string; eager?: boolean }) {
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-linear-to-br from-primary/20 to-primary/5 ${className}`}>
      <Icon className="size-10 text-primary/40" />
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  )
}

const FEATURES: { icon: Icon; title: string; desc: string }[] = [
  { icon: ShieldCheck, title: 'An toàn tuyệt đối', desc: 'Quy trình vô trùng nghiêm ngặt, đảm bảo an toàn tối đa' },
  { icon: Clock, title: 'Đặt lịch nhanh chóng', desc: 'Đặt lịch dễ dàng, xác nhận ngay lập tức' },
  { icon: CalendarCheck, title: 'Nhắc lịch thông minh', desc: 'Nhận thông báo nhắc lịch qua SMS/Zalo' },
  { icon: Tag, title: 'Chi phí minh bạch', desc: 'Bảng giá rõ ràng, không phát sinh' },
  { icon: Headphones, title: 'Tư vấn tận tâm', desc: 'Đội ngũ chăm sóc khách hàng hỗ trợ 24/7' },
]

const SERVICES: { img: string; icon: Icon; title: string; desc: string }[] = [
  { img: examinationService, icon: Stethoscope, title: 'Khám & Tư vấn', desc: 'Kiểm tra tổng quát, tư vấn phác đồ điều trị phù hợp' },
  { img: implantService, icon: Sparkles, title: 'Cấy ghép Implant', desc: 'Phục hồi răng mất với công nghệ Implant hiện đại, bền chắc' },
  { img: braceService, icon: Smile, title: 'Niềng răng', desc: 'Niềng răng thẩm mỹ, hiệu quả cao với nhiều mắc cài hiện đại' },
  { img: teethWhiteningService, icon: Star, title: 'Tẩy trắng răng', desc: 'Công nghệ tẩy trắng tiên tiến, răng trắng sáng tự nhiên' },
  { img: treamentService, icon: Stethoscope, title: 'Điều trị tổng quát', desc: 'Trám răng, nhổ răng, điều trị tuỷ, lấy cao răng và nhiều dịch vụ khác' },
]

const STATS: { icon: Icon; value: string; label: string }[] = [
  { icon: Users, value: '15.000+', label: 'Khách hàng tin tưởng' },
  { icon: Smile, value: '98%', label: 'Hài lòng với dịch vụ' },
  { icon: UserCheck, value: '20+', label: 'Bác sĩ chuyên môn cao' },
  { icon: Award, value: '10+', label: 'Năm kinh nghiệm' },
]

const REASONS = [
  'Đội ngũ bác sĩ giàu kinh nghiệm, tận tâm',
  'Trang thiết bị hiện đại, công nghệ tiên tiến',
  'Quy trình điều trị chuẩn y khoa',
  'Chi phí hợp lý, minh bạch',
  'Chính sách bảo hành rõ ràng',
]

const TESTIMONIALS = [
  { name: 'Nguyễn Minh Châu', role: 'Khách hàng Implant', text: 'Dịch vụ rất tốt, bác sĩ tư vấn tận tình, nhẹ nhàng. Mình rất hài lòng sau khi cấy Implant tại DentalCare.' },
  { name: 'Trần Hoàng Nam', role: 'Khách hàng niềng răng', text: 'Niềng răng ở đây rất uy tín, bác sĩ theo sát kỹ càng, kết quả đúng mong đợi!' },
  { name: 'Lê Thu Thảo', role: 'Khách hàng thân thiết', text: 'Phòng khám sạch sẽ, nhân viên thân thiện, nhanh chóng. Sẽ giới thiệu cho bạn bè.' },
]


export default function HomePage() {
  return (
    <div id="top" className="overflow-x-clip">
      <section className="bg-linear-to-b from-primary/10 to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:gap-10 lg:py-16">
          <div>
            <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
              Nụ cười khoẻ đẹp
              <br />
              <span className="text-primary">Tự tin toả sáng</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-muted-foreground sm:mt-5 sm:text-base">
              DentalCare mang đến giải pháp chăm sóc răng miệng toàn diện với đội ngũ bác sĩ chuyên
              môn cao, công nghệ hiện đại và dịch vụ tận tâm.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              {['Bác sĩ chuyên môn cao', 'Công nghệ hiện đại', 'An toàn & Vô trùng'].map((b) => (
                <span key={b} className="inline-flex items-center gap-1.5 text-foreground/80">
                  <Check className="size-4 text-primary" /> {b}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <a href="#booking" className="rounded-md bg-primary px-6 py-3 text-center font-semibold text-primary-foreground shadow-sm transition hover:opacity-90">
                Đặt lịch ngay
              </a>
              <a href="#services" className="rounded-md border bg-background px-6 py-3 text-center font-semibold transition hover:bg-muted">
                Tìm hiểu thêm
              </a>
            </div>
          </div>
          <Photo src={bannerDentalCare} alt="Chăm sóc răng miệng" icon={Smile} eager className="aspect-4/3 rounded-lg shadow-lg" />
        </div>
      </section>
      <section className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:-mt-8">
        <div className="grid gap-4 rounded-lg border bg-card p-4 shadow-sm sm:grid-cols-2 sm:p-6 lg:grid-cols-5 lg:p-8">
          {FEATURES.map((f) => (
            <div key={f.title} className="text-center">
              <span className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-6" />
              </span>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="services" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold">DỊCH VỤ NỔI BẬT</h2>
          <p className="mt-1 text-muted-foreground">Chăm sóc răng miệng toàn diện cho cả gia đình</p>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {SERVICES.map((s) => (
            <div key={s.title} className="overflow-hidden rounded-lg border bg-card transition hover:shadow-md">
              <Photo src={s.img} alt={s.title} icon={s.icon} className="aspect-4/3" />
              <div className="p-4">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  Tìm hiểu thêm <ArrowRight className="size-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-7 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:py-12">
          {STATS.map((s) => (
            <div key={s.label} className="flex items-center gap-4">
              <s.icon className="size-9 opacity-80" />
              <div>
                <div className="text-3xl font-bold">{s.value}</div>
                <div className="text-sm opacity-90">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="about" className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">VÌ SAO CHỌN DENTALCARE?</h2>
          <ul className="mt-6 space-y-3">
            {REASONS.map((r) => (
              <li key={r} className="flex items-center gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-3.5" />
                </span>
                <span className="text-foreground/80">{r}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-bold">KHÁCH HÀNG NÓI GÌ VỀ CHÚNG TÔI</h2>
          <div className="mt-6 space-y-4">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-lg border bg-card p-4 sm:p-5">
                <p className="text-sm text-foreground/80">“{t.text}”</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-primary/10 font-semibold text-primary">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                  <div className="ml-auto flex gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3.5 fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="booking" className="scroll-mt-20 bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold">ĐẶT LỊCH KHÁM</h2>
            <p className="mt-1 text-muted-foreground">
              Vui lòng điền thông tin để chúng tôi hỗ trợ đặt lịch cho bạn
            </p>
          </div>
          <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-8">
            <div className="rounded-lg border bg-card p-5 sm:p-6">
              <h3 className="font-semibold">Đặt lịch dễ dàng – Khám đúng giờ</h3>
              <ul className="mt-4 space-y-3 text-sm text-foreground/80">
                {['Xác nhận lịch nhanh chóng', 'Nhắc lịch trước 24h', 'Không cần chờ đợi lâu'].map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <Check className="size-4 text-primary" /> {x}
                  </li>
                ))}
              </ul>
            </div>

            <BookingForm />
          </div>
        </div>
      </section>
    </div>
  )
}
