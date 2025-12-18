'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Lock,
  Sparkles,
  Users,
  Lightbulb,
  TrendingUp,
  ArrowRight,
  X,
} from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const goToCharts = () => router.push('/charts')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeBox, setActiveBox] = useState<number | null>(0)

  // simple form state (you can wire this to API later)
  const [brand, setBrand] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const canSubmit = useMemo(() => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    return brand.trim().length > 1 && emailOk && role.trim().length > 1
  }, [brand, email, role])

  const openModal = () => {
    setSubmitted(false)
    setIsModalOpen(true)
  }

  const closeModal = () => setIsModalOpen(false)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    // TODO: POST to your API if you want
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-[#FBF3E6]">
      {/* soft background glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-white/35 blur-3xl" />
      </div>

      {/* Top bar */}
      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        {/* Clickable symbol/logo */}
        <button
          onClick={goToCharts}
          className="group inline-flex items-center gap-3"
          aria-label="Go to charts"
          title="Go to charts"
        >
          <div className="relative grid h-10 w-10 place-items-center rounded-xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5 transition group-hover:scale-[1.02]">
            <div className="grid grid-cols-3 gap-0.5">
              <span className="h-2 w-2 rounded bg-[#77CBB8]" />
              <span className="h-2 w-2 rounded bg-[#F1B34A]" />
              <span className="h-2 w-2 rounded bg-[#E67E67]" />
              <span className="h-2 w-2 rounded bg-[#B88AF7]" />
              <span className="h-2 w-2 rounded bg-[#8DD5FF]" />
              <span className="h-2 w-2 rounded bg-[#FFDFA3]" />
            </div>
          </div>

          <span className="hidden text-sm font-semibold text-black/70 md:block">
            Hued
          </span>
        </button>

        <div className="flex items-center gap-2 text-sm font-semibold text-black/70">
          <Lock className="h-4 w-4" />
          <span>Demo Access Only</span>
        </div>
      </header>

      {/* Main */}
      <main className="relative mx-auto max-w-6xl px-6 pb-16">
        {/* pill */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#77CBB8] px-5 py-2 text-sm font-semibold text-black/80 shadow-[0_10px_30px_rgba(0,0,0,0.10)] ring-1 ring-black/10">
            <Sparkles className="h-4 w-4" />
            <span>Data-Driven Fashion Intelligence</span>
          </div>
        </div>

        {/* hero card */}
        <section className="mx-auto mt-8 max-w-5xl rounded-[28px] bg-white/70 p-10 shadow-[0_18px_60px_rgba(0,0,0,0.12)] ring-1 ring-black/10 backdrop-blur">
          <h1 className="mx-auto max-w-3xl text-center text-4xl font-black leading-tight tracking-tight text-black md:text-5xl">
            Unlock the Fashion Insights That <br className="hidden md:block" />
            Shape Consumer Decisions
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-center text-base font-medium leading-relaxed text-black/70">
            Understand what drives your customers’ fashion decisions & use those insights to shape
            authentic brand and marketing narratives.
          </p>

          {/* 2x2 feature boxes */}
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            <FeatureBox
              selected={activeBox === 0}
              onClick={() => setActiveBox(0)}
              icon={<Users className="h-5 w-5" />}
              text="Are you looking to enhance your customers’ shopping experience?"
            />
            <FeatureBox
              selected={activeBox === 1}
              onClick={() => setActiveBox(1)}
              icon={<Lightbulb className="h-5 w-5" />}
              text="Would insights into top-performing fashion content help guide your next drop?"
            />
            <FeatureBox
              selected={activeBox === 2}
              onClick={() => setActiveBox(2)}
              icon={<Sparkles className="h-5 w-5" />}
              text="Discover how conversations influence your brand ecosystem and perception in real time."
            />
            <FeatureBox
              selected={activeBox === 3}
              onClick={() => setActiveBox(3)}
              icon={<TrendingUp className="h-5 w-5" />}
              text="Do you want to see what trends are gaining attention across fashion communities?"
            />
          </div>

          {/* CTA */}
          <div className="mt-10 flex justify-center">
            <button
              onClick={openModal}
              className="group inline-flex items-center gap-3 rounded-xl bg-[#1B1B1B] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_40px_rgba(0,0,0,0.20)] transition hover:translate-y-[-1px] hover:bg-black"
            >
              <span className="inline-flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-white/10">
                  <Lock className="h-4 w-4" />
                </span>
                Request Access to Demo
              </span>
              <ArrowRight className="h-4 w-4 opacity-90 transition group-hover:translate-x-0.5" />
            </button>
          </div>
        </section>

        {/* bottom dark feature bar */}
        <section className="mx-auto mt-12 max-w-4xl rounded-[22px] bg-[#2A2A2A] p-7 shadow-[0_18px_60px_rgba(0,0,0,0.22)] ring-1 ring-white/10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <BottomPill
              icon={<TrendingUp className="h-5 w-5 text-[#B88AF7]" />}
              title="Real-Time Trends"
              desc="Track what’s resonating in fashion communities"
            />
            <BottomPill
              icon={<Users className="h-5 w-5 text-[#B88AF7]" />}
              title="Consumer Behavior"
              desc="Understand what drives purchase decisions"
            />
            <BottomPill
              icon={<Sparkles className="h-5 w-5 text-[#B88AF7]" />}
              title="Content Insights"
              desc="See which fashion topics generate engagement"
            />
          </div>
        </section>
      </main>

      {/* ✅ Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          onMouseDown={(e) => {
            // click outside closes
            if (e.target === e.currentTarget) closeModal()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') closeModal()
          }}
          tabIndex={-1}
        >
          {/* overlay */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

          {/* card */}
          <div className="relative w-full max-w-xl rounded-[26px] bg-[#FBF7F0] p-8 shadow-[0_18px_70px_rgba(0,0,0,0.20)] ring-1 ring-black/10">
            {/* close */}
            <button
              onClick={closeModal}
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/70 ring-1 ring-black/10 transition hover:bg-white"
              aria-label="Close"
            >
              <X className="h-4 w-4 text-black/70" />
            </button>

            <h2 className="text-center text-lg font-extrabold text-black">
              Get Early Access
            </h2>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <Input
                value={brand}
                onChange={setBrand}
                placeholder="Brand or Company Name"
              />
              <Input value={email} onChange={setEmail} placeholder="Work Email" />
              <Input value={role} onChange={setRole} placeholder="Role" />

              <button
                type="submit"
                disabled={!canSubmit}
                className="
                  mt-2 w-full rounded-xl py-3 text-sm font-bold
                  text-white shadow-[0_14px_40px_rgba(0,0,0,0.18)]
                  transition
                  bg-[#77CBB8] hover:brightness-[0.98]
                  disabled:opacity-50 disabled:cursor-not-allowed
                "
              >
                Submit Request
              </button>

              {submitted && (
                <p className="pt-2 text-center text-sm font-semibold text-black/70">
                  ✅ Request submitted — we’ll reach out soon.
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function FeatureBox({
  icon,
  text,
  selected,
  onClick,
}: {
  icon: React.ReactNode
  text: string
  selected?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'group flex w-full items-center gap-3 rounded-2xl px-5 py-4 text-left ring-1 transition-all duration-300 ease-out',
        selected
          ? 'bg-[#1B1B1B] text-white ring-black/10 shadow-[0_18px_50px_rgba(0,0,0,0.25)] -translate-y-[1px]'
          : 'bg-white text-black ring-black/10 shadow-[0_10px_30px_rgba(0,0,0,0.08)]',
        'hover:bg-[#1B1B1B] hover:text-white hover:shadow-[0_18px_50px_rgba(0,0,0,0.25)] hover:-translate-y-[1px]',
      ].join(' ')}
    >
      <div
        className={[
          'grid h-10 w-10 place-items-center rounded-xl transition-all duration-300',
          selected ? 'bg-white/10 text-white' : 'bg-black/5 text-black/70',
          'group-hover:bg-white/10 group-hover:text-white',
        ].join(' ')}
      >
        {icon}
      </div>

      <p
        className={[
          'text-sm font-semibold leading-relaxed transition-colors duration-300',
          selected ? 'text-white' : 'text-black/70',
          'group-hover:text-white',
        ].join(' ')}
      >
        {text}
      </p>
    </button>
  )
}

function BottomPill({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode
  title: string
  desc: string
}) {
  return (
    <div className="rounded-2xl bg-[#2F2F2F] p-5 ring-1 ring-white/10">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-black/40 ring-1 ring-white/10">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-[#77CBB8]">{title}</h3>
      <p className="mt-1 text-xs font-medium text-white/70">{desc}</p>
    </div>
  )
}

function Input({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="
        w-full rounded-xl border border-black/15 bg-white/40
        px-4 py-3 text-sm font-medium text-black/80
        placeholder:text-black/40
        outline-none transition
        focus:border-black/25 focus:bg-white/55
      "
    />
  )
}
