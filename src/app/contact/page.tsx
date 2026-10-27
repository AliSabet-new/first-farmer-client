import { ContactPageView } from "@/features/contact/contact-page.view";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "تماس با ما",
  description: "راه‌های ارتباط با پشتیبانی اول‌کشاورز — سوالات، پیشنهادها و گزارش مشکلات.",
  path: "/contact",
});

export default function ContactPage() {
  return <ContactPageView />;
}
