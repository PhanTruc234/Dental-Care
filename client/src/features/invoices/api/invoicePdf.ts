import { getInvoicePdf } from './invoice.api'

export async function openInvoicePdf(invoiceId: string, invoiceNo: string) {
  const popup = window.open('', '_blank')
  try {
    const blob = await getInvoicePdf(invoiceId)
    const url = URL.createObjectURL(blob)

    if (popup) {
      popup.opener = null
      popup.location.href = url
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      return true
    }

    const link = document.createElement('a')
    link.href = url
    link.download = `${invoiceNo}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
    return false
  } catch (error) {
    popup?.close()
    throw error
  }
}
