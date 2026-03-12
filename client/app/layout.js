/** Root layout: Navbar + main content + footer. AuthProvider wraps the app so any page can use useAuth(). */
import "./globals.css";
import Navbar from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";

export const metadata = {
  title: "Flipkart - Online Shopping",
  description: "E-commerce clone with product browsing, cart, and orders",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col" style={{ backgroundColor: '#f1f3f6' }}>
        <AuthProvider>
          <Navbar />
          <main className="flex-1" style={{ backgroundColor: '#f1f3f6' }}>{children}</main>
          <footer className="bg-[#172337] text-gray-400 mt-auto">
            <div className="max-w-7xl mx-auto px-4 py-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                <div>
                  <h4 className="text-white font-medium mb-3">About</h4>
                  <ul className="space-y-2 text-sm">
                    <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-3">Help</h4>
                  <ul className="space-y-2 text-sm">
                    <li><a href="#" className="hover:text-white transition-colors">Payments</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">Shipping</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-3">Policy</h4>
                  <ul className="space-y-2 text-sm">
                    <li><a href="#" className="hover:text-white transition-colors">Return Policy</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">Terms of Use</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-3">Social</h4>
                  <ul className="space-y-2 text-sm">
                    <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">YouTube</a></li>
                  </ul>
                </div>
              </div>
              <div className="border-t border-gray-600 pt-6 text-center text-sm">
                <p className="text-gray-500">Flipkart — Demo E-commerce Project</p>
                <p className="mt-1 text-gray-600">Products and brands are for demonstration only.</p>
              </div>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
