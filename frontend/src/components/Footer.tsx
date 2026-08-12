import Link from "next/link";
import { FaFacebook, FaInstagram, FaXTwitter } from "react-icons/fa6";

const exploreLinks = ["Trending", "Top Rated", "Upcoming", "Categories"];
const supportLinks = ["Help Center", "Terms of Service", "Privacy Policy", "Contact Us"];

export default function Footer() {
  return (
    <footer className="bg-card border-t border-border px-6 md:px-12 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-1">
          <h2 className="text-xl font-heading font-bold tracking-tighter text-primary mb-4">THE HUNDRED</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            The ultimate destination for movie discovery and cinematic experiences.
          </p>
        </div>
        <div>
          <h4 className="font-bold mb-4">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {exploreLinks.map((link) => (
              <li key={link}><Link href="#" className="hover:text-primary transition-colors">{link}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Support</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {supportLinks.map((link) => (
              <li key={link}><Link href="#" className="hover:text-primary transition-colors">{link}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Newsletter</h4>
          <p className="text-sm text-muted-foreground mb-4">Get the latest movie updates directly in your inbox.</p>
          <div className="flex gap-2">
            <input type="email" placeholder="Email address" className="bg-secondary border border-border rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-1 focus:ring-primary" />
            <button type="button" className="bg-primary px-4 py-2 rounded-lg text-sm font-bold">Join</button>
          </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border gap-4">
        <p className="text-xs text-muted-foreground">© 2024 The Hundred. All rights reserved.</p>
        <div className="flex gap-6">
          <FaFacebook className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer" />
          <FaXTwitter className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer" />
          <FaInstagram className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer" />
        </div>
      </div>
    </footer>
  );
}
