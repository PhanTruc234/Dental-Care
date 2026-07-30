import { env } from "@/shared/configs/dotenv.js";
import type {
    AppointmentEmailInfo,
    EmailTemplate,
    NewDeviceLoginInfo,
} from "@/shared/types/email.types.js";
import { describeDevice } from "@/shared/utils/user-agent.js";
import { BRAND, escapeHtml, renderLayout, renderText } from "./layout.js";

const buildUrl = (path: string, token: string): string =>
    `${env.CLIENT_URL}${path}?token=${encodeURIComponent(token)}`;

export const verificationEmail = (token: string): EmailTemplate => {
    const url = buildUrl("/verify-email", token);

    return {
        subject: `[${env.APP_NAME}] Xác nhận email của bạn`,
        html: renderLayout({
            heading: "Xác nhận địa chỉ email",
            preheader: `Xác nhận email để kích hoạt tài khoản ${env.APP_NAME} của bạn.`,
            paragraphs: [
                "Cảm ơn bạn đã đăng ký tài khoản.",
                "Nhấn nút bên dưới để xác nhận địa chỉ email và bắt đầu đặt lịch khám.",
            ],
            button: { label: "Xác nhận email", url },
            footnotes: [
                "Liên kết xác nhận sẽ hết hạn sau <strong>24 giờ</strong>.",
                "Nếu bạn không tạo tài khoản, hãy bỏ qua email này.",
            ],
        }),
        text: renderText([
            "Xác nhận địa chỉ email",
            "",
            "Cảm ơn bạn đã đăng ký tài khoản.",
            "Mở đường dẫn sau để xác nhận địa chỉ email của bạn:",
            url,
            "",
            "Liên kết sẽ hết hạn sau 24 giờ.",
            "Nếu bạn không tạo tài khoản, hãy bỏ qua email này.",
        ]),
    };
};

export const resetPasswordEmail = (token: string): EmailTemplate => {
    const url = buildUrl("/reset-password", token);

    return {
        subject: `[${env.APP_NAME}] Đặt lại mật khẩu`,
        html: renderLayout({
            heading: "Đặt lại mật khẩu",
            preheader: `Yêu cầu đặt lại mật khẩu cho tài khoản ${env.APP_NAME}.`,
            paragraphs: [
                "Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.",
                "Nhấn nút bên dưới để chọn mật khẩu mới.",
            ],
            button: { label: "Đặt lại mật khẩu", url, color: BRAND.danger },
            footnotes: [
                "Liên kết sẽ hết hạn sau <strong>1 giờ</strong> và chỉ dùng được một lần.",
                "Nếu bạn không yêu cầu đặt lại mật khẩu, mật khẩu hiện tại vẫn an toàn và bạn có thể bỏ qua email này.",
            ],
        }),
        text: renderText([
            "Đặt lại mật khẩu",
            "",
            "Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.",
            "Mở đường dẫn sau để chọn mật khẩu mới:",
            url,
            "",
            "Liên kết sẽ hết hạn sau 1 giờ và chỉ dùng được một lần.",
            "Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.",
        ]),
    };
};

export const passwordChangedEmail = (): EmailTemplate => ({
    subject: `[${env.APP_NAME}] Mật khẩu đã được thay đổi`,
    html: renderLayout({
        heading: "Mật khẩu đã được thay đổi",
        preheader: "Mật khẩu tài khoản của bạn vừa được cập nhật.",
        paragraphs: [
            "Mật khẩu tài khoản của bạn vừa được thay đổi thành công.",
            "Bạn sẽ cần dùng mật khẩu mới cho những lần đăng nhập tiếp theo.",
        ],
        alert: "Nếu bạn không thực hiện thay đổi này, hãy liên hệ bộ phận hỗ trợ ngay lập tức.",
    }),
    text: renderText([
        "Mật khẩu đã được thay đổi",
        "",
        "Mật khẩu tài khoản của bạn vừa được thay đổi thành công.",
        "Bạn sẽ cần dùng mật khẩu mới cho những lần đăng nhập tiếp theo.",
        "",
        "Nếu bạn không thực hiện thay đổi này, hãy liên hệ bộ phận hỗ trợ ngay lập tức.",
    ]),
});

export const newDeviceLoginEmail = ({
    userAgent,
    ip,
    time,
}: NewDeviceLoginInfo): EmailTemplate => {
    const timeStr = time.toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour12: false,
    });
    const deviceLabel = describeDevice(userAgent);
    const secureUrl = `${env.CLIENT_URL}/forgot-password`;

    return {
        subject: `[${env.APP_NAME}] Đăng nhập từ thiết bị mới`,
        html: renderLayout({
            heading: "Đăng nhập từ thiết bị mới",
            preheader: `Tài khoản ${env.APP_NAME} vừa được đăng nhập từ một thiết bị mới.`,
            paragraphs: [
                "Chúng tôi ghi nhận một lần đăng nhập từ thiết bị chưa từng sử dụng trước đây:",
                `<strong>Thời gian:</strong> ${escapeHtml(timeStr)}<br>` +
                    `<strong>Địa chỉ IP:</strong> ${escapeHtml(ip)}<br>` +
                    `<strong>Thiết bị:</strong> ${escapeHtml(deviceLabel)}`,
                "Nếu đây là bạn, bạn có thể bỏ qua email này.",
            ],
            button: {
                label: "Bảo mật tài khoản",
                url: secureUrl,
                color: BRAND.danger,
            },
            alert: "Nếu KHÔNG phải bạn, hãy đổi mật khẩu ngay để bảo vệ tài khoản.",
        }),
        text: renderText([
            "Đăng nhập từ thiết bị mới",
            "",
            "Chúng tôi ghi nhận một lần đăng nhập từ thiết bị chưa từng sử dụng:",
            `Thời gian: ${timeStr}`,
            `Địa chỉ IP: ${ip}`,
            `Thiết bị: ${deviceLabel}`,
            "",
            "Nếu KHÔNG phải bạn, hãy đổi mật khẩu ngay:",
            secureUrl,
        ]),
    };
};

const appointmentDateParts = (scheduledAt: Date) => ({
    date: scheduledAt.toLocaleDateString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }),
    time: scheduledAt.toLocaleTimeString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }),
});

const appointmentDetails = (info: AppointmentEmailInfo): string => {
    const { date, time } = appointmentDateParts(info.scheduledAt);
    return [
        `<strong>Mã lịch hẹn:</strong> ${escapeHtml(info.appointmentId.slice(0, 8).toUpperCase())}`,
        `<strong>Bệnh nhân:</strong> ${escapeHtml(info.patientName)}`,
        `<strong>Bác sĩ:</strong> ${escapeHtml(info.dentistName)}`,
        `<strong>Dịch vụ:</strong> ${escapeHtml(info.serviceName)}`,
        `<strong>Thời gian:</strong> ${escapeHtml(time)}, ${escapeHtml(date)}`,
        `<strong>Thời lượng dự kiến:</strong> ${info.duration} phút`,
        `<strong>Địa điểm:</strong> ${escapeHtml(env.CLINIC_ADDRESS)}`,
    ].join("<br>");
};

const appointmentTextDetails = (info: AppointmentEmailInfo): string[] => {
    const { date, time } = appointmentDateParts(info.scheduledAt);
    return [
        `Mã lịch hẹn: ${info.appointmentId.slice(0, 8).toUpperCase()}`,
        `Bệnh nhân: ${info.patientName}`,
        `Bác sĩ: ${info.dentistName}`,
        `Dịch vụ: ${info.serviceName}`,
        `Thời gian: ${time}, ${date}`,
        `Thời lượng dự kiến: ${info.duration} phút`,
        `Địa điểm: ${env.CLINIC_ADDRESS}`,
        `Điện thoại phòng khám: ${env.CLINIC_PHONE}`,
    ];
};

export const appointmentPendingEmail = (
    info: AppointmentEmailInfo,
): EmailTemplate => ({
    subject: `[${env.APP_NAME}] Đã tiếp nhận yêu cầu đặt lịch`,
    html: renderLayout({
        heading: "Yêu cầu đặt lịch đã được tiếp nhận",
        preheader:
            "Lịch hẹn của bạn đang ở trạng thái chờ phòng khám xác nhận.",
        paragraphs: [
            `Xin chào <strong>${escapeHtml(info.recipientName)}</strong>,`,
            "Phòng khám đã tiếp nhận yêu cầu đặt lịch của bạn. Lịch hẹn hiện đang ở trạng thái <strong>Chờ xác nhận</strong>.",
            appointmentDetails(info),
            "Chúng tôi sẽ gửi thêm email ngay khi lịch hẹn được xác nhận.",
        ],
        footnotes: [
            `Cần hỗ trợ, vui lòng liên hệ <strong>${escapeHtml(env.CLINIC_PHONE)}</strong>.`,
        ],
    }),
    text: renderText([
        `Xin chào ${info.recipientName},`,
        "",
        "Phòng khám đã tiếp nhận yêu cầu đặt lịch của bạn.",
        "Trạng thái: Chờ xác nhận.",
        "",
        ...appointmentTextDetails(info),
        "",
        "Chúng tôi sẽ gửi thêm email ngay khi lịch hẹn được xác nhận.",
    ]),
});

export const appointmentConfirmedEmail = (
    info: AppointmentEmailInfo,
): EmailTemplate => ({
    subject: `[${env.APP_NAME}] Lịch hẹn đã được xác nhận`,
    html: renderLayout({
        heading: "Lịch hẹn đã được xác nhận",
        preheader: "Phòng khám đã xác nhận lịch khám của bạn.",
        paragraphs: [
            `Xin chào <strong>${escapeHtml(info.recipientName)}</strong>,`,
            "Lịch hẹn của bạn đã được phòng khám <strong>xác nhận</strong>.",
            appointmentDetails(info),
            "Vui lòng có mặt trước giờ hẹn khoảng 10 phút để hoàn tất thủ tục.",
        ],
        footnotes: [
            `Nếu cần thay đổi lịch, vui lòng liên hệ sớm qua số <strong>${escapeHtml(env.CLINIC_PHONE)}</strong>.`,
        ],
    }),
    text: renderText([
        `Xin chào ${info.recipientName},`,
        "",
        "Lịch hẹn của bạn đã được phòng khám xác nhận.",
        "",
        ...appointmentTextDetails(info),
        "",
        "Vui lòng có mặt trước giờ hẹn khoảng 10 phút để hoàn tất thủ tục.",
    ]),
});

export const appointmentReminderEmail = (
    info: AppointmentEmailInfo,
): EmailTemplate => {
    const { date, time } = appointmentDateParts(info.scheduledAt);
    return {
        subject: `[${env.APP_NAME}] Nhắc lịch khám lúc ${time}, ${date}`,
        html: renderLayout({
            heading: "Nhắc lịch khám sắp tới",
            preheader: `Bạn có lịch khám lúc ${time}, ${date}.`,
            paragraphs: [
                `Xin chào <strong>${escapeHtml(info.recipientName)}</strong>,`,
                "Đây là email nhắc lịch khám sắp tới của bạn:",
                appointmentDetails(info),
                "Vui lòng có mặt trước giờ hẹn khoảng 10 phút. Chúc bạn có một buổi thăm khám thuận lợi.",
            ],
            footnotes: [
                `Nếu không thể đến, vui lòng báo sớm cho phòng khám qua số <strong>${escapeHtml(env.CLINIC_PHONE)}</strong>.`,
            ],
        }),
        text: renderText([
            `Xin chào ${info.recipientName},`,
            "",
            "Đây là email nhắc lịch khám sắp tới của bạn:",
            "",
            ...appointmentTextDetails(info),
            "",
            "Vui lòng có mặt trước giờ hẹn khoảng 10 phút.",
        ]),
    };
};
