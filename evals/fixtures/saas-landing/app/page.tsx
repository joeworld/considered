import { motion } from "framer-motion";
import { Sparkles, Zap, Shield } from "lucide-react";

const features = [
  { icon: Sparkles, title: "AI-Powered", body: "Leverage cutting-edge AI to revolutionize your invoicing workflow." },
  { icon: Zap, title: "Lightning Fast", body: "Seamlessly create invoices in seconds, not hours." },
  { icon: Shield, title: "Secure", body: "Enterprise-grade security you can trust." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-500 text-white">
      <section className="flex flex-col items-center justify-center py-32 text-center">
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="text-6xl font-bold bg-clip-text">
          Unlock the Power of Effortless Invoicing 🚀
        </motion.h1>
        <p className="mt-6 max-w-xl text-lg opacity-80">Elevate your freelance business with the all-in-one platform loved by thousands.</p>
        <div className="mt-10 flex gap-4">
          <button className="rounded-full bg-white px-8 py-3 text-purple-700 shadow-2xl">Get Started</button>
          <button className="rounded-full border border-white/40 px-8 py-3 backdrop-blur">Learn More</button>
        </div>
      </section>
      <section className="grid grid-cols-3 gap-8 px-24 pb-32">
        {features.map((f, i) => (
          <motion.div key={f.title} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.2 }} className="rounded-3xl bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
            <f.icon className="h-8 w-8" />
            <h3 className="mt-4 text-xl font-semibold">{f.title}</h3>
            <p className="mt-2 opacity-80">{f.body}</p>
          </motion.div>
        ))}
      </section>
    </main>
  );
}
